# ScientaCalc — Professional Scientific Calculator

> **A portfolio-grade Scientific Calculator built with Python + Flask + HTML/CSS/JS**
> Demonstrating Core Python concepts through a real-world, visually modern web application.

---

## 🖼 Preview

| Dark Mode (Neon Glassmorphism) | Light Mode (Arctic Glass) |
|---|---|
| Deep space dark with cyan/purple neon accents | Frosted glass with indigo/pink palette |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Installation

```bash
# 1. Navigate to the project folder
cd scientific_calculator

# 2. (Recommended) Create a virtual environment
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the application
python app.py

# 5. Open your browser at:
#    http://127.0.0.1:5000
```

---

## 📁 Project Structure

```
scientific_calculator/
│
├── app.py                      ← Flask backend (Core Python logic)
│
├── templates/
│   └── index.html              ← Full HTML layout (single-page app)
│
├── static/
│   ├── css/
│   │   └── style.css           ← Glassmorphism + neon CSS
│   └── js/
│       └── app.js              ← JavaScript (UI, API calls, keyboard)
│
├── requirements.txt            ← Python dependencies
└── README.md                   ← This file
```

---

## 🧮 Features

### ✅ Arithmetic Operations
| Operation | Button | Example |
|-----------|--------|---------|
| Addition | `+` | `5 + 3 = 8` |
| Subtraction | `−` | `10 - 4 = 6` |
| Multiplication | `×` | `6 × 7 = 42` |
| Division | `÷` | `15 ÷ 4 = 3.75` |
| Modulus | `%` | `17 % 5 = 2` |
| Power | `xʸ` | `2 ** 8 = 256` |

### ✅ Scientific Operations
| Operation | Button | Notes |
|-----------|--------|-------|
| Square Root | `√` | `sqrt(144) = 12` |
| Cube Root | `∛` | `(27)**(1/3) = 3` |
| Factorial | `n!` | `factorial(10) = 3628800` |
| Logarithm (base 10) | `log` | `log(1000) = 3` |
| Natural Log | `ln` | `log(e) = 1` |
| Exponential | `eˣ` | `exp(1) = e` |
| Absolute Value | `|x|` | `abs(-42) = 42` |

### ✅ Trigonometry (degrees)
| Function | Inverse |
|----------|---------|
| `sin` | `sin⁻¹` |
| `cos` | `cos⁻¹` |
| `tan` | `tan⁻¹` |

### ✅ Advanced Features
- **ANS button** — reuse previous result
- **Memory (M+, M−, MR, MC)** — store and recall values
- **Live Preview** — see result as you type
- **Calculation History** — session-based, last 50 entries
- **Copy Result** — one-click clipboard copy
- **Dark/Light Theme** — persisted in localStorage
- **Sound Effects** — Web Audio API (no external files)
- **Keyboard Support** — full number row + operators + Enter/Backspace/Esc
- **Unit Converter** — Length, Weight, Temperature, Speed
- **Session Statistics** — total, successful, errors, avg/max/min
- **Math Facts** — random interesting math facts
- **Responsive Design** — works on mobile, tablet, desktop
- **Error Handling** — divide by zero, invalid expressions, overflow

---

## 🐍 Python Concepts Demonstrated

| Concept | Where in code |
|---------|--------------|
| **Variables** | `State` variables, function-local vars throughout |
| **Data Types** | `int`, `float`, `str`, `bool`, `list`, `dict`, `tuple` |
| **Arithmetic Operators** | All operations in `calculate_operation()` |
| **Comparison Operators** | Validation checks (`if a < 0`, `if b == 0`) |
| **Functions** | `safe_evaluate()`, `calculate_operation()`, `format_result()`, etc. |
| **User-Defined Functions** | All functions in `app.py` |
| **Lists** | `MATH_FACTS`, `session["history"]`, `numeric_results` |
| **Dictionaries** | `THEMES`, `UNIT_CATEGORIES`, response objects |
| **Tuples** | `SCIENTIFIC_CONSTANTS`, `SUPPORTED_OPERATIONS` |
| **Strings** | Expression parsing, string formatting, `replace()`, `strip()` |
| **Exception Handling** | `try/except` in every calculation function |
| **Conditional Logic** | `if/elif/else` chains in `calculate_operation()` |
| **Loops** | `for entry in history` in `get_calculation_stats()` |
| **F-strings** | Error messages and formatted output |
| **Type Checking** | `isinstance(result, float)` |
| **List Comprehensions** | History processing, constants mapping |
| **Import Statements** | `math`, `random`, `json`, `flask` |

---

## 🌐 API Endpoints

| Method | Route | Purpose |
|--------|-------|---------|
| `GET` | `/` | Serve main page |
| `POST` | `/api/calculate` | Evaluate expression string |
| `POST` | `/api/operation` | Named operation (e.g. sin) |
| `GET` | `/api/history` | Get session history |
| `POST` | `/api/history/clear` | Clear session history |
| `GET` | `/api/math-fact` | Random math fact |
| `GET` | `/api/stats` | Session statistics |
| `POST` | `/api/convert` | Unit conversion |
| `GET` | `/api/unit-categories` | Available unit types |
| `GET` | `/api/constants` | Scientific constants |

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0–9` | Enter digits |
| `+ - * /` | Operators |
| `Enter` or `=` | Evaluate |
| `Backspace` | Delete last character |
| `Escape` or `Delete` | Clear all |
| `.` | Decimal point |
| `( )` | Brackets |
| `%` | Modulus |
| `^` | Power |

---

## 🎨 Design System

- **Dark Theme**: Deep navy base (`#080c18`) with `#00f5ff` cyan and `#7b2fff` purple accents
- **Light Theme**: Frosted white (`#e8ecf8`) with `#6c63ff` indigo and `#ff6b9d` pink accents
- **Typography**: Orbitron (display) + JetBrains Mono (numbers) + Exo 2 (body)
- **Effects**: Glassmorphism, CSS glow shadows, gradient mesh background, ripple animations
- **Grid**: CSS Grid + Flexbox, fully responsive at 640px and 960px breakpoints

---

## 👨‍💻 Developer

**Kanzul Iman Arain**
Final-Year Student — Department of Computer Systems Engineering
Mehran University of Engineering and Technology (MUET)

> *"Built to demonstrate that learning Python through real projects creates
> deeper understanding than any textbook exercise."*

---

## 📄 License

This project is open source and available for educational and portfolio use.

---

*ScientaCalc © 2024 — Python + Flask + HTML/CSS/JS*
