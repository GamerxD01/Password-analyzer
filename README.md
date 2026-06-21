# Password Strength Analyzer

A standalone browser tool that evaluates user-entered passwords for length, complexity, predictable patterns, common-password usage, and character uniqueness.

## Features

- Real-time strength score from 0 to 100
- Checks for length, character variety, common passwords, sequences, repeated characters, and uniqueness
- Targeted improvement suggestions
- Strong password alternative generator
- Optional reuse detection using locally stored SHA-256 hashes

## How to Run

Open `index.html` in a browser.

No build step or server is required.

## Security Note

The reuse feature stores SHA-256 hashes in `localStorage` for learning purposes only. Production systems should never store plain passwords or unsalted fast hashes. Use a password hashing algorithm such as Argon2, bcrypt, scrypt, or PBKDF2 with a unique salt and appropriate work factor.
