from llama_index.core.query_engine import NLSQLTableQueryEngine
from llama_index.core.tools import QueryEngineTool
from llama_index.core import SQLDatabase, PromptTemplate, Response
from llama_index.core.query_pipeline import QueryPipeline as QP
from llama_index.llms.openai import OpenAI
from sqlalchemy import (
    create_engine,
    MetaData,
    Table,
    Column,
    String,
    Integer,
    select,
    column,
)
from llama_index.core.agent.react.types import (
    ActionReasoningStep,
    ObservationReasoningStep,
    ResponseReasoningStep,
)
from llama_index.core.agent import Task, AgentChatResponse
from llama_index.core.query_pipeline import (
    StatefulFnComponent,
    QueryComponent,
    ToolRunnerComponent,
)
from llama_index.core.llms import MessageRole
from typing import Dict, Any, Optional, Tuple, List, cast, Set
from llama_index.core.agent import ReActChatFormatter
from llama_index.core.query_pipeline import InputComponent, Link
from llama_index.core.llms import ChatMessage
from llama_index.core.tools import BaseTool
from llama_index.core.agent.react.output_parser import ReActOutputParser
from llama_index.core.llms import ChatResponse
from llama_index.core.agent.types import Task


# The string form of the URL is dialect[+driver]://user:password@host/dbname[?key=value..],
# where dialect is a database name such as mysql, oracle, postgresql, etc., and driver
# the name of a DBAPI, such as psycopg2, pyodbc, cx_oracle, etc.
# Alternatively, the URL can be an instance of ~sqlalchemy.engine.url.URL.
url = (
    "mysql+pymysql://doadmin:AVNS_MwZbRtjDVeat1T41D4a"
    "@collage-db-do-user-17380674-0.j.db.ondigitalocean.com:25060/defaultdb"
)

# All table names in the MySQL database
table_names = [
    "users",
    "user_keywords",
    "instructors",
    "courses",
    "threads",
    "manual_tags",
    "user_ratings_new",
    "connections",
    "profileViewers",
    "filters",
    "class_schedules",
    "class_schedule_days",
    "demo_users",
    "notifications",
    "actions",
    "user_subscriptions",
    "user_ai_usage",
    "user_interests",
    "saved_courses_current",
    "saved_courses_past",
    "saved_courses_planned",
    "majors",
    "major_requirements",
    "ai_mentor_queries"
]

engine = create_engine(url)
sql_database = SQLDatabase(engine)

sql_query_engine = NLSQLTableQueryEngine(
    sql_database=sql_database,
    tables=table_names,
    verbose=True,
)


sql_tool = QueryEngineTool.from_defaults(
    query_engine=sql_query_engine,
    name="sql_tool",
    description=(
        "Useful for translating a natural language query"
        " into a SQL query into Collage database"
    ),
)


# Input Component
## This is the component that produces agent inputs to the rest of the components
## Can also put initialization logic here.
# def agent_input_fn(state: Dict[str, Any]) -> str:
#     """Agent input function.

#     Returns:
#         A Dictionary of output keys and values. If you are specifying
#         src_key when defining links between this component and other
#         components, make sure the src_key matches the specified output_key.
#     """
#     task = state["task"]
#     if len(state["current_reasoning"]) == 0:
#         reasoning_step = ObservationReasoningStep(observation=task.input)
#         state["current_reasoning"].append(reasoning_step)
#     return task.input
def agent_input_fn(state: Dict[str, Any]) -> Dict:
    """Agent input function."""
    task = state["task"]
    state["convo_history"].append(f"User: {task.input}")
    convo_history_str = "\n".join(state["convo_history"]) or "None"
    return {"input": task.input, "convo_history": convo_history_str}


agent_input_component = StatefulFnComponent(fn=agent_input_fn)


retry_prompt_str = """\
You are trying to generate a proper natural language query given a user input.

This query will then be interpreted by a downstream text-to-SQL agent which
will convert the query to a SQL statement. If the agent triggers an error,
then that will be reflected in the current conversation history (see below).

If the conversation history is None, use the user input. If its not None,
generate a new SQL query that avoids the problems of the previous SQL query.

Pay attention to the \"connections\" table, This connections table represents
a follower-following relationship between users. Each row indicates that a user
(follower_id) follows another user (followed_id).

Also note that any mention of Collage should not be in the database query
because it is not the \"college\" column in users table. It is a company name.

Input: {input}
Convo history (failed attempts):
{convo_history}

New input: """

retry_prompt = PromptTemplate(retry_prompt_str)


## define prompt function
def react_prompt_fn(
    state: Dict[str, Any], input: str, tools: List[BaseTool]
) -> List[ChatMessage]:
    task = state["task"]
    # Add input to reasoning
    chat_formatter = ReActChatFormatter()
    cur_prompt = chat_formatter.format(
        tools,
        chat_history=task.memory.get(),
        current_reasoning=state["current_reasoning"],
    )
    return cur_prompt


react_prompt_component = StatefulFnComponent(
    fn=react_prompt_fn, partial_dict={"tools": [sql_tool]}
)


def parse_react_output_fn(state: Dict[str, Any], chat_response: ChatResponse):
    """Parse ReAct output into a reasoning step."""
    output_parser = ReActOutputParser()
    reasoning_step = output_parser.parse(chat_response.message.content)
    return {"done": reasoning_step.is_done, "reasoning_step": reasoning_step}


parse_react_output = StatefulFnComponent(fn=parse_react_output_fn)


validate_prompt_str = """\
Given the user query, validate whether the inferred SQL query and
response from executing the query is correct and answers the query.

Answer with YES or NO.

Query: {input}
Inferred SQL query: {sql_query}
SQL Response: {sql_response}

Result: """

validate_prompt = PromptTemplate(validate_prompt_str)

MAX_ITER = 3 # TODO: adjust this


def agent_output_fn(
    state: Dict[str, Any], output: Response
) -> Tuple[AgentChatResponse, bool]:
    """Agent output component."""
    task = state["task"]
    print(f"> Inferred SQL Query: {output.metadata['sql_query']}")
    print(f"> SQL Response: {str(output)}")
    state["convo_history"].append(
        f"Assistant (inferred SQL query): {output.metadata['sql_query']}"
    )
    state["convo_history"].append(f"Assistant (response): {str(output)}")

    # run a mini chain to get response
    validate_prompt_partial = validate_prompt.as_query_component(
        partial={
            "sql_query": output.metadata["sql_query"],
            "sql_response": str(output),
        }
    )
    qp = QP(chain=[validate_prompt_partial, OpenAI(model="gpt-4o")])
    validate_output = qp.run(input=task.input)

    state["count"] += 1
    is_done = False
    if state["count"] >= MAX_ITER:
        is_done = True
    if "YES" in validate_output.message.content:
        is_done = True

    return str(output), is_done


agent_output_component = StatefulFnComponent(fn=agent_output_fn)


def run_tool_fn(state: Dict[str, Any], reasoning_step: ActionReasoningStep):
    """Run tool and process tool output."""
    task = state["task"]
    tool_runner_component = ToolRunnerComponent(
        [sql_tool], callback_manager=task.callback_manager
    )
    tool_output = tool_runner_component.run_component(
        tool_name=reasoning_step.action,
        tool_input=reasoning_step.action_input,
    )
    observation_step = ObservationReasoningStep(observation=str(tool_output))
    state["current_reasoning"].append(observation_step)
    # TODO: get output

    # return tuple of current output and False for is_done
    return observation_step.get_content(), False


run_tool = StatefulFnComponent(fn=run_tool_fn)


def process_response_fn(
    state: Dict[str, Any], response_step: ResponseReasoningStep
):
    """Process response."""
    state["current_reasoning"].append(response_step)
    return response_step.response, True


process_response = StatefulFnComponent(fn=process_response_fn)
