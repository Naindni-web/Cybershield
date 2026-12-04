
from flask import Flask, request, jsonify
from flask_cors import CORS
from urllib.parse import urlsplit, parse_qs
from difflib import SequenceMatcher
import ipaddress
import re

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 16 * 1024


# --------------------------------
# CYBERSHIELD CONFIGURATION
# --------------------------------

SUSPICIOUS_KEYWORDS = [
    "login",
    "verify",
    "secure",
    "account",
    "password",
    "banking",
    "signin",
    "confirm",
    "wallet"
]

URL_SHORTENERS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "shorturl.at"
]

KNOWN_BRANDS = [
    "google",
    "microsoft",
    "amazon",
    "paypal",
    "apple",
    "facebook"
]

REDIRECT_PARAMETERS = [
    "redirect",
    "redirect_url",
    "return",
    "return_url",
    "next",
    "continue",
    "destination"
]


# --------------------------------
# URL VALIDATION
# --------------------------------

def validate_url(user_url):

    if not isinstance(user_url, str):
        raise ValueError("URL must be text.")

    user_url = user_url.strip()

    if not user_url:
        raise ValueError("Please enter a URL.")

    if len(user_url) > 2048:
        raise ValueError("URL is too long.")

    if re.search(r"\s", user_url):
        raise ValueError("URL must not contain spaces.")

    try:
        parsed = urlsplit(user_url)

    except ValueError:
        raise ValueError("Invalid website address.")

    if parsed.scheme.lower() not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS URLs are supported.")

    try:
        hostname = parsed.hostname
        port = parsed.port

    except ValueError:
        raise ValueError("Invalid website address or port number.")

    if not hostname:
        raise ValueError("Invalid website address.")

    hostname = hostname.lower().rstrip(".")

    if not hostname:
        raise ValueError("Invalid hostname.")

    # Check whether hostname is an IP address

    try:
        ipaddress.ip_address(hostname)
        is_ip = True

    except ValueError:
        is_ip = False

        # Convert international domains to ASCII

        try:
            hostname = hostname.encode("idna").decode("ascii")

        except UnicodeError:
            raise ValueError("Invalid international domain.")

        if len(hostname) > 253:
            raise ValueError("Hostname is too long.")

        labels = hostname.split(".")

        for label in labels:

            if (
                not label
                or len(label) > 63
                or not re.fullmatch(
                    r"[a-z0-9](?:[a-z0-9-]*[a-z0-9])?",
                    label
                )
            ):
                raise ValueError("Invalid domain format.")

    return parsed, hostname, is_ip, port


# --------------------------------
# RISK ANALYSIS ENGINE
# --------------------------------

def analyze_url(user_url):

    parsed, hostname, is_ip, port = validate_url(user_url)

    warnings = []
    risk_details = []
    score = 0

    def add_warning(title, points, explanation):

        nonlocal score

        score += points

        warnings.append(title)

        risk_details.append({
            "indicator": title,
            "points": points,
            "explanation": explanation
        })

    # 1. HTTPS CHECK

    if parsed.scheme.lower() != "https":

        add_warning(
            "Website does not use HTTPS.",
            20,
            "The connection does not use HTTPS encryption."
        )

    # 2. IP ADDRESS CHECK

    if is_ip:

        add_warning(
            "Website uses an IP address.",
            25,
            "The website is accessed directly through an IP address."
        )

    # 3. EMBEDDED CREDENTIALS CHECK

    if parsed.username is not None or parsed.password is not None:

        add_warning(
            "URL contains embedded credentials.",
            25,
            "The URL contains username or password information before the hostname."
        )

    # 4. PUNYCODE CHECK

    if any(
        label.startswith("xn--")
        for label in hostname.split(".")
    ):

        add_warning(
            "Domain contains a punycode label.",
            25,
            "Internationalized domain encoding can sometimes be used to imitate other domains."
        )

    # 5. SUBDOMAIN CHECK

    if len(hostname.split(".")) > 4:

        add_warning(
            "Website has an unusually long subdomain structure.",
            10,
            "The hostname contains several subdomain levels."
        )

    # 6. SUSPICIOUS HOSTNAME KEYWORDS

    matched_keywords = [
        word for word in SUSPICIOUS_KEYWORDS
        if word in hostname
    ]

    if matched_keywords:

        add_warning(
            "Domain contains suspicious keywords.",
            15,
            "Sensitive-action keywords were found in the hostname: "
            + ", ".join(matched_keywords)
        )

    # 7. URL PATH ANALYSIS

    path_text = parsed.path.lower()

    path_keywords = [
        "login",
        "verify",
        "password",
        "signin",
        "account"
    ]

    matched_path = [
        word for word in path_keywords
        if word in path_text
    ]

    if matched_path:

        add_warning(
            "URL path contains sensitive-action keywords.",
            10,
            "The URL path contains: "
            + ", ".join(matched_path)
        )

    # 8. URL LENGTH CHECK

    if len(user_url) > 100:

        add_warning(
            "URL is unusually long.",
            10,
            "Long URLs can make the destination harder to inspect."
        )

    # 9. URL SHORTENER CHECK

    if hostname in URL_SHORTENERS:

        add_warning(
            "URL uses a known shortening service.",
            10,
            "The final destination is hidden behind a shortened link."
        )

    # 10. UNUSUAL PORT CHECK

    if port is not None and port not in (80, 443):

        add_warning(
            "Website uses a non-standard port.",
            10,
            "The URL specifies a port other than the usual HTTP or HTTPS ports."
        )

    # 11. LOOKALIKE DOMAIN DETECTION

    domain_name = hostname.split(".")[0]

    normalized_domain = re.sub(
        r"[^a-z0-9]",
        "",
        domain_name
    )

    for brand in KNOWN_BRANDS:

        similarity = SequenceMatcher(
            None,
            normalized_domain,
            brand
        ).ratio()

        if (
            normalized_domain != brand
            and len(normalized_domain) >= 5
            and similarity >= 0.85
        ):

            add_warning(
                "Possible lookalike domain pattern.",
                20,
                f"The domain resembles the brand name '{brand}'. "
                "This is a similarity indicator, not proof of impersonation."
            )

            break

    # 12. REDIRECT PARAMETER DETECTION

    query_parameters = parse_qs(
        parsed.query,
        keep_blank_values=True
    )

    for parameter in REDIRECT_PARAMETERS:

        if parameter in query_parameters:

            add_warning(
                "URL contains a redirect-related parameter.",
                10,
                f"The URL contains the parameter '{parameter}'. "
                "Its destination should be independently verified."
            )

            break

    # --------------------------------
    # RISK SCORE CALCULATION
    # --------------------------------

    score = min(score, 100)

    if score >= 50:
        risk_level = "High"

    elif score >= 20:
        risk_level = "Medium"

    else:
        risk_level = "Low"

    # --------------------------------
    # API RESPONSE
    # --------------------------------

    return {
        "url": user_url,
        "risk_score": score,
        "risk_level": risk_level,
        "warning_count": len(warnings),
        "risk_indicators": warnings,
        "risk_details": risk_details,
        "status": f"{risk_level} Risk Detected",
        "analysis_type": "Heuristic URL Analysis",
        "checks_performed": 12,
        "disclaimer": (
            "This is a heuristic assessment, not a verified "
            "probability of phishing or a guarantee of website safety."
        )
    }


# --------------------------------
# FLASK ROUTES
# --------------------------------

@app.route("/")
def home():

    return jsonify({
        "project": "CyberShield",
        "message": "CyberShield Advanced Security Backend is Running!",
        "status": "Online",
        "version": "3.1"
    })


@app.route("/scan", methods=["POST"])
def scan_url():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "error": "Please send valid JSON data."
        }), 400

    user_url = data.get("url", "")

    try:

        result = analyze_url(user_url)

        return jsonify(result), 200

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 400

    except Exception:

        app.logger.exception("Unexpected scan error")

        return jsonify({
            "error": "An unexpected error occurred during analysis."
        }), 500


# --------------------------------
# ERROR HANDLING
# --------------------------------

@app.errorhandler(413)
def request_too_large(error):

    return jsonify({
        "error": "Request is too large."
    }), 413


# --------------------------------
# START SERVER
# --------------------------------

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
