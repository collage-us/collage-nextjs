import os
from flask import request, redirect, jsonify, Flask
from dotenv import load_dotenv
import collage_server as collage
from collage_server.firebase import auth
from collage_server.server.main import firebase_jwt_required
import stripe

stripe.api_key=os.getenv("STRIPE_SECRET_KEY")
endpoint_secret=os.getenv("STRIPE_WEBHOOK_SECRET")

@collage.app.route('/api/create-checkout-session', methods=["POST"])
@firebase_jwt_required
def create_checkout_session():
    user_info = request.user
    user_email = user_info['email']

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            mode="subscription",
            line_items=[{
                "price": "price_1Qzz1FIjFnljyL7qRFGRkCf9", #replace with actual price_id (currently a $0.10 test subscription)
                "quantity": 1,
            }],
            customer_email=user_email,
            success_url="https://joincollage.com/platform",
            cancel_url="https://joincollage.com/platform",
        )
    except Exception as e:
        return jsonify(error=str(e)), 400

    return jsonify({"sessionId": session.id})

@collage.app.route('/api/check-premium-user', methods=['GET'])
@firebase_jwt_required
def check_premium_user():
    user_info = request.user
    user_id = user_info['db_user_id']

    connection = collage.model.get_db()
    try:
        with connection.cursor(dictionary=True) as cursor:
            query = """
                SELECT * FROM user_subscriptions
                WHERE user_id = %s AND plan_type = 'premium'
            """
            cursor.execute(query, (user_id,))
            premium_user = cursor.fetchone()
            if premium_user is None:
                return jsonify({"premium": 'none'}), 200
            else:
                return jsonify({"premium": premium_user['status']}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


#TO DO: REGISTER ENDPOINT (https://docs.stripe.com/webhooks)
@collage.app.route('/webhook', methods=['POST'])
def webhook():
    payload = request.data
    sig_header = request.headers.get('Stripe-Signature')

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, endpoint_secret)
    except ValueError:
        return "Invalid payload", 400
    except stripe.error.SignatureVerificationError:
        return "Invalid signature", 400
    
    if event and event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        customer_email = session.get('customer_email')

        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            query = "SELECT user_id FROM users WHERE email = %s"
            cursor.execute(query, (customer_email,))
            result = cursor.fetchone()

            if result:
                user_id = result['user_id']
                query = """
                    INSERT INTO user_subscriptions (user_id, plan_type, status, start_date, end_date)
                    VALUES (%s, 'premium', 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 MONTH))
                    ON DUPLICATE KEY UPDATE
                        plan_type = 'premium',
                        status = 'active',
                        start_date = NOW(),
                        end_date = DATE_ADD(NOW(), INTERVAL 1 MONTH)
                """
                cursor.execute(query, (user_id,))
            connection.commit()
    
    elif event and event['type'] in ['customer.subscription.deleted', 'customer.subscription.updated']:
        subscription = event['data']['object']
        cancelled = subscription.get('cancel_at_period_end')
        status = subscription.get('status')

        customer_id = subscription.get('customer')
        customer = stripe.Customer.retrieve(customer_id)
        customer_email = customer.get('email')

        connection = collage.model.get_db()
        with connection.cursor(dictionary=True) as cursor:
            query = "SELECT user_id FROM users WHERE email = %s"
            cursor.execute(query, (customer_email,))
            result = cursor.fetchone()

            if result:
                user_id = result['user_id']

                # Decide which status to apply based on `status` and `cancelled`
                if status == 'expired' or event['type'] == 'customer.subscription.deleted':
                    new_status = 'expired'
                elif cancelled:
                    new_status = 'canceled'
                else:
                    new_status = 'active'
                
                update_query = """
                    UPDATE user_subscriptions
                    SET status = %s,
                        last_updated = NOW()
                    WHERE user_id = %s
                """
                cursor.execute(update_query, (new_status, user_id))
            connection.commit()

    
    # elif event and event['type'] in ['customer.subscription.deleted', 'customer.subscription.updated']:
    #     subscription = event['data']['object']
    #     cancelled = subscription.get('cancel_at_period_end')
    #     status = subscription.get('status')
    #     print("cancelled: ", cancelled)

    #     if cancelled:
    #         customer_id = subscription.get('customer')
    #         customer = stripe.Customer.retrieve(customer_id)
    #         customer_email = customer.get('email')
            
    #         connection = collage.model.get_db()
    #         with connection.cursor(dictionary=True) as cursor:
    #             query = "SELECT user_id FROM users WHERE email = %s"
    #             cursor.execute(query, (customer_email,))
    #             result = cursor.fetchone()

    #             if result:
    #                 user_id = result['user_id']
    #                 query = """
    #                     UPDATE user_subscriptions
    #                     SET status = 'canceled',
    #                         last_updated = NOW()
    #                     WHERE user_id = %s
    #                 """
    #                 cursor.execute(query, (user_id,))
    #             connection.commit()
    #     else:
    #         customer_id = subscription.get('customer')
    #         customer = stripe.Customer.retrieve(customer_id)
    #         customer_email = customer.get('email')

    #         connection = collage.model.get_db()
    #         with connection.cursor(dictionary=True) as cursor:
    #             query = "SELECT user_id FROM users WHERE email = %s"
    #             cursor.execute(query, (customer_email,))
    #             result = cursor.fetchone()

    #             if result:
    #                 user_id = result['user_id']
    #                 query = """
    #                     UPDATE user_subscriptions
    #                     SET status = 'active',
    #                         last_updated = NOW()
    #                     WHERE user_id = %s
    #                 """
    #                 cursor.execute(query, (user_id,))
    #             connection.commit()

    #     if status == 'expired':
    #         customer_id = subscription.get('customer')
    #         customer = stripe.Customer.retrieve(customer_id)
    #         customer_email = customer.get('email')
    #         print(customer_email)
            
    #         connection = collage.model.get_db()
    #         with connection.cursor(dictionary=True) as cursor:
    #             query = "SELECT user_id FROM users WHERE email = %s"
    #             cursor.execute(query, (customer_email,))
    #             result = cursor.fetchone()
    #             print(result)

    #             if result:
    #                 user_id = result['user_id']
    #                 query = """
    #                     UPDATE user_subscriptions
    #                     SET status = 'expired',
    #                         last_updated = NOW()
    #                     WHERE user_id = %s
    #                 """
    #                 cursor.execute(query, (user_id,))
    #             connection.commit()

    return jsonify(success=True)

