import secrets
import string
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)


def calculate_strength(password, length, use_upper, use_lower, use_numbers, use_symbols):
    score = 0
    if length >= 8:
        score += 1
    if length >= 12:
        score += 1
    if length >= 16:
        score += 1
    if use_upper:
        score += 1
    if use_lower:
        score += 1
    if use_numbers:
        score += 1
    if use_symbols:
        score += 1

    if score <= 2:
        return "Weak"
    elif score <= 4:
        return "Medium"
    elif score <= 5:
        return "Strong"
    else:
        return "Very Strong"


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/generate-password", methods=["POST"])
def generate_password():
    data = request.get_json()

    length = data.get("length", 12)
    use_upper = data.get("uppercase", True)
    use_lower = data.get("lowercase", True)
    use_numbers = data.get("numbers", True)
    use_symbols = data.get("symbols", False)

    # Validate
    if not any([use_upper, use_lower, use_numbers, use_symbols]):
        return jsonify({"error": "Please select at least one character type."}), 400

    try:
        length = int(length)
        if length < 4 or length > 64:
            return jsonify({"error": "Password length must be between 4 and 64."}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid password length."}), 400

    charset = ""
    if use_upper:
        charset += string.ascii_uppercase
    if use_lower:
        charset += string.ascii_lowercase
    if use_numbers:
        charset += string.digits
    if use_symbols:
        charset += string.punctuation

    # Guarantee at least one char from each chosen set
    guaranteed = []
    if use_upper:
        guaranteed.append(secrets.choice(string.ascii_uppercase))
    if use_lower:
        guaranteed.append(secrets.choice(string.ascii_lowercase))
    if use_numbers:
        guaranteed.append(secrets.choice(string.digits))
    if use_symbols:
        guaranteed.append(secrets.choice(string.punctuation))

    remaining_length = length - len(guaranteed)
    rest = [secrets.choice(charset) for _ in range(remaining_length)]

    password_list = guaranteed + rest
    secrets.SystemRandom().shuffle(password_list)
    password = "".join(password_list)

    strength = calculate_strength(password, length, use_upper, use_lower, use_numbers, use_symbols)

    return jsonify({"password": password, "strength": strength})


if __name__ == "__main__":
    app.run(debug=True)
