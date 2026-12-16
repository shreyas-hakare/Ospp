# Banker's Algorithm Simulator (Web Interface)

An interactive visual simulator for Operating System Deadlock Avoidance using Dijkstra's **Banker's Algorithm**.

## Features
- **Dynamic System Sizing:** Configure between 2–10 processes (`P0`–`Pn`) and 1–6 resource types (`A`–`F`).
- **Live Matrix Calculation:** Automatically computes the `Need = Max - Allocation` matrix and highlights invalid states (`Allocation > Max`).
- **Full & Step-by-Step Safety Check:** Run the entire safety check at once or step through process evaluations one by one to observe how the `Work` vector updates.
- **Interactive Resource-Request Testing:** Submit a resource request vector for any process to test whether granting it keeps the system in a safe state (with automatic rollback if unsafe).
- **Built-in Presets:** Includes a classic Safe State textbook preset, an Unsafe State deadlock preset, and a randomizer.

## How to Run
1. Extract the ZIP archive.
2. Double-click `index.html` to open it directly in any modern web browser (Chrome, Edge, Firefox, Safari) — no server or installation required.
