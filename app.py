"""
============================================================
  ScientaCalc - Scientific Calculator Web Application
  Built with Python + Flask
  Developer: Kanzul Iman Arain
  Purpose: Portfolio / University Project / Resume Showcase
============================================================

This file demonstrates Core Python Concepts:
  - Variables & Data Types
  - Functions & User-Defined Functions
  - Dictionaries, Lists, Tuples
  - Exception Handling
  - Conditional Logic
  - String Manipulation
  - Loops & Control Statements
  - Operators
"""

# ─── Imports ────────────────────────────────────────────────
import math
import random
import re
import json
from flask import Flask, render_template, request, jsonify, session

# ─── App Initialization ─────────────────────────────────────
app = Flask(__name__)
app.secret_key = "scientacalc_secret_2024"   # Required for session-based history

# ─── Constants (Tuple) ──────────────────────────────────────
# Tuples are immutable — perfect for fixed scientific constants
SCIENTIFIC_CONSTANTS = (
    ("π (Pi)",        math.pi),
    ("e (Euler)",     math.e),
    ("φ (Golden)",    (1 + math.sqrt(5)) / 2),
    ("√2",            math.sqrt(2)),
    ("ln(2)",         math.log(2)),
)

# ─── Supported Operations (Tuple of strings) ────────────────
SUPPORTED_OPERATIONS = (
    "add", "subtract", "multiply", "divide",
    "modulus", "power", "sqrt", "cbrt",
    "factorial", "percentage", "log", "ln",
    "sin", "cos", "tan", "asin", "acos", "atan",
    "abs", "floor", "ceil", "exp",
)

# ─── Math Facts (List of strings) ───────────────────────────
MATH_FACTS = [
    "Zero is the only number that can't be represented in Roman numerals.",
    "A 'googol' is 1 followed by 100 zeros — larger than atoms in the universe.",
    "Pi (π) has been calculated to over 100 trillion digits.",
    "The Fibonacci sequence appears in sunflower seed arrangements in nature.",
    "The equals sign (=) was invented by Welsh mathematician Robert Recorde in 1557.",
    "In a room of 23 people, there's a 50% chance two share a birthday.",
    "A prime number has exactly two divisors: 1 and itself.",
    "The number 1 is neither prime nor composite — it's a unit.",
    "Euler's identity e^(iπ) + 1 = 0 connects five fundamental constants.",
    "The word 'algebra' comes from Arabic 'al-jabr', meaning reunion of broken parts.",
    "There are infinitely many prime numbers — proven by Euclid around 300 BC.",
    "The number 6 is 'perfect': its divisors (1+2+3) sum to itself.",
    "Kaprekar's constant: apply 6174 trick to any 4-digit number repeatedly.",
    "A Möbius strip has only one side and one boundary curve.",
    "Ramanujan could see patterns in numbers that others never imagined.",
]

# ─── Theme Configurations (Dictionary) ──────────────────────
# Dictionaries store key-value pairs — great for settings/themes
THEMES = {
    "dark": {
        "name":       "Dark Neon",
        "primary":    "#0a0e1a",
        "accent":     "#00f5ff",
        "secondary":  "#7b2fff",
        "text":       "#e0e6ff",
    },
    "light": {
        "name":       "Arctic Glass",
        "primary":    "#f0f4ff",
        "accent":     "#6c63ff",
        "secondary":  "#ff6b9d",
        "text":       "#1a1a2e",
    },
}

# ─── Unit Converter Data (base-unit ratios unless noted) ─────
UNIT_CATEGORIES = {
    "Length": {
        "Meters":        1.0,
        "Kilometers":    0.001,
        "Centimeters":   100.0,
        "Millimeters":   1000.0,
        "Miles":         0.000621371,
        "Yards":         1.09361,
        "Feet":          3.28084,
        "Inches":        39.3701,
        "Nautical miles": 0.000539957,
    },
    "Weight": {
        "Kilograms":     1.0,
        "Grams":         1000.0,
        "Milligrams":    1000000.0,
        "Metric tons":   0.001,
        "Pounds":        2.20462,
        "Ounces":        35.274,
        "Stone":         0.157473,
    },
    "Temperature": {
        "Celsius":       "celsius",
        "Fahrenheit":    "fahrenheit",
        "Kelvin":        "kelvin",
    },
    "Volume": {
        "Liters":        1.0,
        "Milliliters":   1000.0,
        "Cubic meters":  0.001,
        "Gallons (US)":  0.264172,
        "Quarts (US)":   1.05669,
        "Pints (US)":    2.11338,
        "Cups (US)":     4.22675,
        "Fluid ounces":  33.814,
        "Cubic feet":    0.0353147,
        "Cubic inches":  61.0237,
    },
    "Area": {
        "Square meters": 1.0,
        "Square km":     1e-6,
        "Hectares":      0.0001,
        "Acres":         0.000247105,
        "Square miles":  3.861e-7,
        "Square yards":  1.19599,
        "Square feet":   10.7639,
        "Square inches": 1550.0031,
    },
    "Speed": {
        "m/s":           1.0,
        "km/h":          3.6,
        "mph":           2.23694,
        "knots":         1.94384,
        "ft/s":          3.28084,
        "Mach (sea lvl)": 0.00291545,
    },
    "Time": {
        "Seconds":       1.0,
        "Milliseconds":  1000.0,
        "Minutes":       1 / 60,
        "Hours":         1 / 3600,
        "Days":          1 / 86400,
        "Weeks":         1 / 604800,
        "Months (30d)":  1 / 2592000,
        "Years":         1 / 31536000,
    },
    "Data": {
        "Bytes":         1.0,
        "Bits":          8.0,
        "Kilobytes":     1 / 1024,
        "Megabytes":     1 / (1024 ** 2),
        "Gigabytes":     1 / (1024 ** 3),
        "Terabytes":     1 / (1024 ** 4),
        "Kilobits":      8 / 1024,
        "Megabits":      8 / (1024 ** 2),
        "Gigabits":      8 / (1024 ** 3),
    },
    "Energy": {
        "Joules":        1.0,
        "Kilojoules":    0.001,
        "Calories":      0.239006,
        "Kilocalories":  0.000239006,
        "Watt-hours":    1 / 3600,
        "kWh":           2.77778e-7,
        "BTU":           0.000947817,
        "Foot-pounds":   0.737562,
    },
    "Pressure": {
        "Pascal":        1.0,
        "Kilopascal":    0.001,
        "Bar":           1e-5,
        "PSI":           0.000145038,
        "atm":           9.86923e-6,
        "mmHg":          0.00750062,
        "inHg":          0.0002953,
        "Torr":          0.00750062,
    },
    "Force": {
        "Newtons":       1.0,
        "Kilonewtons":   0.001,
        "Dynes":         100000.0,
        "Pound-force":   0.224809,
        "Kilogram-force": 0.101972,
    },
    "Power": {
        "Watts":         1.0,
        "Kilowatts":     0.001,
        "Megawatts":     1e-6,
        "Horsepower":    0.00134102,
        "BTU per hour":  3.41214,
    },
    "Angle": {
        "Degrees":       1.0,
        "Radians":       math.pi / 180,
        "Gradians":      10 / 9,
        "Turns":         1 / 360,
    },
}

# ════════════════════════════════════════════════════════════
#  CORE CALCULATION ENGINE
#  Demonstrates: functions, exception handling, conditionals
# ════════════════════════════════════════════════════════════

def _build_trig_namespace(angle_mode: str) -> dict:
    """Return sin/cos/tan/asin/acos/atan for degree or radian mode."""
    use_deg = angle_mode.lower() != "rad"
    if use_deg:
        return {
            "sin":  lambda x: math.sin(math.radians(x)),
            "cos":  lambda x: math.cos(math.radians(x)),
            "tan":  lambda x: math.tan(math.radians(x)),
            "asin": lambda x: math.degrees(math.asin(x)),
            "acos": lambda x: math.degrees(math.acos(x)),
            "atan": lambda x: math.degrees(math.atan(x)),
        }
    return {
        "sin":  math.sin,
        "cos":  math.cos,
        "tan":  math.tan,
        "asin": math.asin,
        "acos": math.acos,
        "atan": math.atan,
    }


def safe_evaluate(expression: str, angle_mode: str = "deg") -> dict:
    """
    Safely evaluate a mathematical expression.
    
    Python Concepts Used:
      - String manipulation (replace, strip)
      - Exception handling (try/except)
      - Conditional logic (if/elif/else)
      - Dictionary return type
    
    Args:
        expression (str): The math expression to evaluate
        angle_mode (str): "deg" (default) or "rad" for trigonometry
    
    Returns:
        dict: {"result": value, "error": None} or {"result": None, "error": msg}
    """
    # ── Input Validation ──────────────────────────────────
    if not expression or not expression.strip():
        return {"result": None, "error": "Empty expression"}

    # ── String cleaning: replace display symbols ──────────
    clean_expr = expression.strip()
    clean_expr = clean_expr.replace("×", "*")
    clean_expr = clean_expr.replace("÷", "/")
    clean_expr = clean_expr.replace("−", "-")
    clean_expr = clean_expr.replace("^", "**")
    clean_expr = clean_expr.replace("π", str(math.pi))
    # Euler's e only when not part of a name (exp, sin, log10, …)
    clean_expr = re.sub(
        r"(?<![a-zA-Z_])e(?![a-zA-Z0-9_])",
        str(math.e),
        clean_expr,
    )

    trig = _build_trig_namespace(angle_mode)

    # ── Safe namespace: only allow math functions ──────────
    safe_namespace = {
        "__builtins__": {},   # Block all builtins for security
        "abs":   abs,
        "round": round,
        "pow":   pow,
        "math":  math,
        "sqrt":  math.sqrt,
        "log":   math.log,
        "log10": math.log10,
        "log2":  math.log2,
        "exp":   math.exp,
        "floor": math.floor,
        "ceil":  math.ceil,
        "pi":    math.pi,
        "e":     math.e,
        "factorial": math.factorial,
        "degrees": math.degrees,
        "radians": math.radians,
        **trig,
    }

    # ── Evaluate with exception handling ──────────────────
    try:
        result = eval(clean_expr, safe_namespace)   # pylint: disable=eval-used

        # Handle special float cases
        if isinstance(result, float):
            if math.isinf(result):
                return {"result": None, "error": "Result is Infinity"}
            if math.isnan(result):
                return {"result": None, "error": "Result is Not a Number"}
            # Round floats to avoid floating-point noise
            result = round(result, 10)

        return {"result": result, "error": None}

    except ZeroDivisionError:
        return {"result": None, "error": "Division by zero is undefined"}
    except ValueError as ve:
        return {"result": None, "error": f"Math error: {str(ve)}"}
    except OverflowError:
        return {"result": None, "error": "Number too large to compute"}
    except SyntaxError:
        return {"result": None, "error": "Invalid expression syntax"}
    except Exception as ex:
        return {"result": None, "error": f"Calculation failed: {str(ex)}"}


def calculate_operation(operation: str, values: list) -> dict:
    """
    Perform a named mathematical operation.
    
    Python Concepts Used:
      - Functions with parameters
      - Lists as input
      - Conditional logic (if/elif chains)
      - Exception handling
    
    Args:
        operation (str): Operation name from SUPPORTED_OPERATIONS
        values (list): List of numeric inputs
    
    Returns:
        dict with result or error
    """
    # ── Validate operation ─────────────────────────────────
    if operation not in SUPPORTED_OPERATIONS:
        return {"result": None, "error": f"Unknown operation: {operation}"}

    try:
        # ── Extract values from list ───────────────────────
        a = float(values[0]) if len(values) > 0 else 0.0
        b = float(values[1]) if len(values) > 1 else 0.0

        # ── Operation dispatch using conditional logic ─────
        if operation == "add":
            result = a + b
        elif operation == "subtract":
            result = a - b
        elif operation == "multiply":
            result = a * b
        elif operation == "divide":
            if b == 0:
                return {"result": None, "error": "Division by zero"}
            result = a / b
        elif operation == "modulus":
            if b == 0:
                return {"result": None, "error": "Modulus by zero"}
            result = a % b
        elif operation == "power":
            result = a ** b
        elif operation == "sqrt":
            if a < 0:
                return {"result": None, "error": "Square root of negative number"}
            result = math.sqrt(a)
        elif operation == "cbrt":
            result = math.copysign(abs(a) ** (1/3), a)
        elif operation == "factorial":
            n = int(a)
            if n < 0:
                return {"result": None, "error": "Factorial of negative number"}
            if n > 170:
                return {"result": None, "error": "Number too large for factorial"}
            result = math.factorial(n)
        elif operation == "percentage":
            result = a / 100.0
        elif operation == "log":
            if a <= 0:
                return {"result": None, "error": "Log of non-positive number"}
            result = math.log10(a)
        elif operation == "ln":
            if a <= 0:
                return {"result": None, "error": "ln of non-positive number"}
            result = math.log(a)
        elif operation == "sin":
            result = math.sin(math.radians(a))
        elif operation == "cos":
            result = math.cos(math.radians(a))
        elif operation == "tan":
            if abs(math.cos(math.radians(a))) < 1e-10:
                return {"result": None, "error": "tan is undefined at this angle"}
            result = math.tan(math.radians(a))
        elif operation == "asin":
            if not (-1 <= a <= 1):
                return {"result": None, "error": "asin input must be between -1 and 1"}
            result = math.degrees(math.asin(a))
        elif operation == "acos":
            if not (-1 <= a <= 1):
                return {"result": None, "error": "acos input must be between -1 and 1"}
            result = math.degrees(math.acos(a))
        elif operation == "atan":
            result = math.degrees(math.atan(a))
        elif operation == "abs":
            result = abs(a)
        elif operation == "floor":
            result = math.floor(a)
        elif operation == "ceil":
            result = math.ceil(a)
        elif operation == "exp":
            result = math.exp(a)
        else:
            return {"result": None, "error": "Operation not implemented"}

        # ── Round floats ───────────────────────────────────
        if isinstance(result, float):
            result = round(result, 10)

        return {"result": result, "error": None}

    except (IndexError, ValueError) as e:
        return {"result": None, "error": f"Invalid input: {str(e)}"}
    except Exception as e:
        return {"result": None, "error": f"Error: {str(e)}"}


def format_result(value) -> str:
    """
    Format a numeric result for clean display.
    
    Python Concepts: string formatting, type checking, conditionals
    """
    if value is None:
        return "Error"

    # Integer check: if float is whole number, show as int
    if isinstance(value, float) and value.is_integer() and abs(value) < 1e15:
        return str(int(value))

    # Scientific notation for very large/small numbers
    if isinstance(value, float):
        if abs(value) >= 1e12 or (abs(value) < 1e-6 and value != 0):
            return f"{value:.6e}"
        return str(value)

    return str(value)


def get_calculation_stats(history: list) -> dict:
    """
    Generate statistics from calculation history.
    
    Python Concepts: loops, list operations, dictionary building
    
    Args:
        history (list): List of history entry dicts
    
    Returns:
        dict of statistics
    """
    # ── Default stats dictionary ───────────────────────────
    stats = {
        "total_calculations": 0,
        "successful":         0,
        "errors":             0,
        "avg_result":         0.0,
        "max_result":         None,
        "min_result":         None,
        "numeric_results":    [],
    }

    if not history:
        return stats

    # ── Loop through history list ──────────────────────────
    numeric_results = []
    for entry in history:
        stats["total_calculations"] += 1
        result = entry.get("result", "")

        # Try to extract a numeric result
        try:
            num = float(result)
            numeric_results.append(num)
            stats["successful"] += 1
        except (ValueError, TypeError):
            stats["errors"] += 1

    # ── Compute statistics if we have numbers ──────────────
    if numeric_results:
        stats["avg_result"]      = round(sum(numeric_results) / len(numeric_results), 4)
        stats["max_result"]      = round(max(numeric_results), 4)
        stats["min_result"]      = round(min(numeric_results), 4)
        stats["numeric_results"] = numeric_results[-10:]  # Last 10

    return stats


def convert_units(value: float, from_unit: str, to_unit: str, category: str) -> dict:
    """
    Convert between units in a given category.
    
    Python Concepts: dictionary lookup, conditionals, exception handling
    """
    try:
        units = UNIT_CATEGORIES.get(category, {})

        if from_unit not in units or to_unit not in units:
            return {"result": None, "error": "Unknown unit"}

        # ── Special case: Temperature (not a simple ratio) ─
        if category == "Temperature":
            c = float(value)  # Work in Celsius internally

            # Convert FROM unit to Celsius
            if from_unit == "Fahrenheit":
                c = (c - 32) * 5 / 9
            elif from_unit == "Kelvin":
                c = c - 273.15

            # Convert FROM Celsius to target unit
            if to_unit == "Fahrenheit":
                result = c * 9 / 5 + 32
            elif to_unit == "Kelvin":
                result = c + 273.15
            else:
                result = c

        else:
            # ── Standard ratio-based conversion ───────────
            base_value   = float(value) / units[from_unit]  # to base unit
            result       = base_value * units[to_unit]       # to target

        return {"result": round(result, 6), "error": None}

    except Exception as e:
        return {"result": None, "error": str(e)}


# ════════════════════════════════════════════════════════════
#  FLASK ROUTES
# ════════════════════════════════════════════════════════════

@app.route("/")
def index():
    """Serve the main calculator page."""
    # Pass scientific constants to the template
    constants = [{"name": c[0], "value": round(c[1], 8)} for c in SCIENTIFIC_CONSTANTS]
    return render_template("index.html", constants=constants)


@app.route("/api/calculate", methods=["POST"])
def api_calculate():
    """
    API endpoint: evaluate a full expression string.
    Expects JSON: {"expression": "2 + 3 * sin(30)"}
    """
    data       = request.get_json()
    expression = data.get("expression", "").strip()
    angle_mode = data.get("angle_mode", "deg")

    calc_result = safe_evaluate(expression, angle_mode)

    # ── Format result string ───────────────────────────────
    if calc_result["error"] is None:
        formatted = format_result(calc_result["result"])
    else:
        formatted = calc_result["error"]

    # ── Store in session history (list) ───────────────────
    if "history" not in session:
        session["history"] = []

    history_entry = {
        "expression": expression,
        "result":     formatted,
        "error":      calc_result["error"] is not None,
    }

    session["history"] = (session["history"] + [history_entry])[-50:]  # Keep last 50
    session.modified = True

    return jsonify({
        "result":     formatted,
        "raw":        calc_result["result"],
        "error":      calc_result["error"],
        "expression": expression,
    })


@app.route("/api/operation", methods=["POST"])
def api_operation():
    """
    API endpoint: perform a named operation.
    Expects JSON: {"operation": "sin", "values": [30]}
    """
    data      = request.get_json()
    operation = data.get("operation", "")
    values    = data.get("values", [])

    result = calculate_operation(operation, values)
    formatted = format_result(result["result"]) if not result["error"] else result["error"]

    return jsonify({
        "result":    formatted,
        "raw":       result["result"],
        "error":     result["error"],
        "operation": operation,
    })


@app.route("/api/history", methods=["GET"])
def api_history():
    """Return session calculation history."""
    history = session.get("history", [])
    return jsonify({"history": history, "count": len(history)})


@app.route("/api/history/clear", methods=["POST"])
def api_clear_history():
    """Clear session history."""
    session["history"] = []
    session.modified   = True
    return jsonify({"success": True, "message": "History cleared"})


@app.route("/api/math-fact", methods=["GET"])
def api_math_fact():
    """Return a random math fact from the list."""
    fact = random.choice(MATH_FACTS)   # random.choice on a list
    return jsonify({"fact": fact})


@app.route("/api/stats", methods=["GET"])
def api_stats():
    """Return calculation statistics for the current session."""
    history = session.get("history", [])
    stats   = get_calculation_stats(history)
    return jsonify(stats)


@app.route("/api/convert", methods=["POST"])
def api_convert():
    """
    Unit conversion endpoint.
    Expects JSON: {"value": 100, "from": "Celsius", "to": "Fahrenheit", "category": "Temperature"}
    """
    data     = request.get_json()
    value    = data.get("value", 0)
    from_u   = data.get("from", "")
    to_u     = data.get("to", "")
    category = data.get("category", "Length")

    result = convert_units(float(value), from_u, to_u, category)
    return jsonify(result)


@app.route("/api/unit-categories", methods=["GET"])
def api_unit_categories():
    """Return available unit categories and their units."""
    categories = {}
    for cat, units in UNIT_CATEGORIES.items():
        categories[cat] = list(units.keys())
    return jsonify(categories)


@app.route("/api/constants", methods=["GET"])
def api_constants():
    """Return scientific constants."""
    constants = [{"name": c[0], "value": round(c[1], 10)} for c in SCIENTIFIC_CONSTANTS]
    return jsonify({"constants": constants})


@app.route("/api/themes", methods=["GET"])
def api_themes():
    """Return available themes."""
    return jsonify(THEMES)


# ─── Run Application ─────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 55)
    print("  ScientaCalc — Scientific Calculator")
    print("  Developer : Kanzul Iman Arain")
    print("  Running at: http://127.0.0.1:5000")
    print("=" * 55)
    app.run(debug=True, host="0.0.0.0", port=5000)
