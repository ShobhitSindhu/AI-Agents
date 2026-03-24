import numpy as np
import plotly.graph_objects as go

# =========================================================
# EMBEDDING LEARNING SIMULATOR
# Full version with:
# - 3D animated word movement
# - color group legend
# - dynamic live vector display below legend
# - play / pause / slider
# =========================================================

# ---------------------------------------------------------
# 1. WORD GROUPS
# ---------------------------------------------------------
groups = {
    "Engine/Heat": [
        "engine", "motor", "overheating", "coolant", "radiator",
        "heat", "fan", "temperature", "leak", "warning"
    ],
    "Battery/Electrical": [
        "battery", "voltage", "charging", "alternator", "current",
        "cable", "ignition", "spark", "power", "drain"
    ],
    "Tire/Wheel": [
        "tire", "pressure", "wheel", "brake", "alignment",
        "puncture", "vibration", "rotation", "grip", "road"
    ],
    "Service/Dealership": [
        "service", "warranty", "schedule", "mechanic", "repair",
        "workshop", "inspection", "invoice", "customer", "dealer"
    ],
    "Noise/Other": [
        "weather", "music", "coffee", "paper", "office",
        "window", "screen", "laptop", "chair", "bottle"
    ]
}

words = [w for ws in groups.values() for w in ws]
word_to_idx = {w: i for i, w in enumerate(words)}

word_group = {}
for group_name, group_words in groups.items():
    for word in group_words:
        word_group[word] = group_name

group_colors = {
    "Engine/Heat": "#2563eb",
    "Battery/Electrical": "#f59e0b",
    "Tire/Wheel": "#16a34a",
    "Service/Dealership": "#9333ea",
    "Noise/Other": "#6b7280"
}
colors = [group_colors[word_group[w]] for w in words]

# ---------------------------------------------------------
# 2. TRAINING SENTENCES
# ---------------------------------------------------------
sentences = [
    ["engine", "overheating", "coolant", "leak", "warning"],
    ["motor", "overheating", "radiator", "fan", "temperature"],
    ["engine", "radiator", "coolant", "temperature", "fan"],
    ["engine", "motor", "heat", "overheating", "coolant"],
    ["radiator", "coolant", "leak", "temperature", "warning"],

    ["battery", "charging", "voltage", "alternator", "power"],
    ["battery", "drain", "ignition", "cable", "current"],
    ["battery", "spark", "ignition", "power", "voltage"],
    ["alternator", "battery", "charging", "current", "cable"],
    ["drain", "battery", "warning", "power", "voltage"],

    ["tire", "pressure", "warning", "wheel", "vibration"],
    ["brake", "wheel", "alignment", "road", "grip"],
    ["tire", "puncture", "pressure", "road", "wheel"],
    ["wheel", "brake", "road", "grip", "alignment"],
    ["pressure", "tire", "warning", "vibration", "road"],

    ["service", "schedule", "warranty", "dealer", "customer"],
    ["repair", "workshop", "mechanic", "inspection", "invoice"],
    ["dealer", "warranty", "service", "repair", "schedule"],
    ["mechanic", "inspection", "repair", "customer", "service"],
    ["workshop", "invoice", "dealer", "repair", "customer"],

    ["coffee", "office", "paper", "laptop", "screen"],
    ["music", "weather", "window", "chair", "bottle"],
    ["office", "paper", "screen", "laptop", "chair"],
    ["music", "coffee", "weather", "window", "bottle"]
]

# ---------------------------------------------------------
# 3. INITIAL RANDOM POSITIONS
# ---------------------------------------------------------
SEED = 42
np.random.seed(SEED)
positions = np.random.randn(len(words), 3)

# ---------------------------------------------------------
# 4. TRAINING LOGIC
# ---------------------------------------------------------
def update_positions(
    pos: np.ndarray,
    sentence: list[str],
    lr: float = 0.30,
    repulsion: float = 0.002,
    center_pull: float = 0.01,
    noise_scale: float = 0.005
) -> np.ndarray:
    idxs = [word_to_idx[w] for w in sentence]

    # Pull active words toward their local centroid
    centroid = pos[idxs].mean(axis=0)
    for i in idxs:
        pos[i] += lr * (centroid - pos[i])

    # Mild repulsion so points don't collapse into one dot
    for i in range(len(pos)):
        diff = pos[i] - pos
        dist2 = np.sum(diff**2, axis=1) + 1e-6
        force = np.sum(diff / dist2[:, None], axis=0)
        pos[i] += repulsion * force

    # Keep the cloud centered
    pos -= center_pull * pos

    # Tiny jitter so the motion feels alive
    pos += np.random.normal(0, noise_scale, pos.shape)

    return pos

# ---------------------------------------------------------
# 5. COSINE SIMILARITY
# ---------------------------------------------------------
def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    na = np.linalg.norm(a)
    nb = np.linalg.norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return float(np.dot(a, b) / (na * nb))

def nearest_words(pos: np.ndarray, target: str, top_n: int = 5):
    target_idx = word_to_idx[target]
    sims = []
    for w in words:
        if w == target:
            continue
        sim = cosine_similarity(pos[target_idx], pos[word_to_idx[w]])
        sims.append((w, sim))
    sims.sort(key=lambda x: x[1], reverse=True)
    return sims[:top_n]

# ---------------------------------------------------------
# 6. VECTOR DISPLAY HELPER
# ---------------------------------------------------------
def build_vector_display_text(pos: np.ndarray, tracked_words: list[str]) -> str:
    lines = ["<b>Live Vectors</b><br>"]
    for w in tracked_words:
        x, y, z = pos[word_to_idx[w]]
        lines.append(f"{w}: [{x: .3f}, {y: .3f}, {z: .3f}]<br>")
    return "".join(lines)

# ---------------------------------------------------------
# 7. LEGEND TEXT
# ---------------------------------------------------------
legend_text = (
    "<b>Color Groups</b><br>"
    "Blue = Engine/Heat<br>"
    "Orange = Battery/Electrical<br>"
    "Green = Tire/Wheel<br>"
    "Purple = Service/Dealership<br>"
    "Gray = Noise/Other"
)

tracked_words = ["engine", "battery", "tire", "service", "coffee"]

# ---------------------------------------------------------
# 8. BUILD TRAINING HISTORY
# ---------------------------------------------------------
history = [positions.copy()]
step_labels = ["Initial random vectors"]
active_word_sets = [set()]

epochs = 8

for epoch in range(epochs):
    for sentence in sentences:
        positions = update_positions(positions, sentence)
        history.append(positions.copy())
        step_labels.append(f"Epoch {epoch + 1} | {' '.join(sentence)}")
        active_word_sets.append(set(sentence))

# ---------------------------------------------------------
# 9. BUILD ANIMATION FRAMES
# ---------------------------------------------------------
frames = []

for step, pos in enumerate(history):
    active_words = active_word_sets[step]
    marker_sizes = [16 if w in active_words else 8 for w in words]
    vector_text = build_vector_display_text(pos, tracked_words)

    frame = go.Frame(
        data=[
            go.Scatter3d(
                x=pos[:, 0],
                y=pos[:, 1],
                z=pos[:, 2],
                mode="markers+text",
                text=words,
                textposition="top center",
                marker=dict(
                    size=marker_sizes,
                    color=colors,
                    opacity=0.90
                ),
                hovertemplate=(
                    "<b>%{text}</b><br>"
                    "x=%{x:.3f}<br>"
                    "y=%{y:.3f}<br>"
                    "z=%{z:.3f}<extra></extra>"
                )
            )
        ],
        name=str(step),
        layout=go.Layout(
            title=f"Embedding Learning Simulator<br><sup>{step_labels[step]}</sup>",
            annotations=[
                dict(
                    text=legend_text,
                    x=1.02,
                    y=0.98,
                    xref="paper",
                    yref="paper",
                    showarrow=False,
                    align="left",
                    bordercolor="#d1d5db",
                    borderwidth=1,
                    bgcolor="white",
                    font=dict(size=12)
                ),
                dict(
                    text=vector_text,
                    x=1.02,
                    y=0.68,
                    xref="paper",
                    yref="paper",
                    showarrow=False,
                    align="left",
                    bordercolor="#d1d5db",
                    borderwidth=1,
                    bgcolor="white",
                    font=dict(size=12, family="Courier New")
                )
            ]
        )
    )
    frames.append(frame)

# ---------------------------------------------------------
# 10. INITIAL FIGURE
# ---------------------------------------------------------
initial_marker_sizes = [8] * len(words)

fig = go.Figure(
    data=[
        go.Scatter3d(
            x=history[0][:, 0],
            y=history[0][:, 1],
            z=history[0][:, 2],
            mode="markers+text",
            text=words,
            textposition="top center",
            marker=dict(
                size=initial_marker_sizes,
                color=colors,
                opacity=0.90
            ),
            hovertemplate=(
                "<b>%{text}</b><br>"
                "x=%{x:.3f}<br>"
                "y=%{y:.3f}<br>"
                "z=%{z:.3f}<extra></extra>"
            )
        )
    ],
    frames=frames
)

# ---------------------------------------------------------
# 11. SLIDER
# ---------------------------------------------------------
slider_steps = []
for i in range(len(history)):
    slider_steps.append({
        "args": [
            [str(i)],
            {
                "frame": {"duration": 250, "redraw": True},
                "mode": "immediate",
                "transition": {"duration": 120}
            }
        ],
        "label": str(i),
        "method": "animate"
    })

# ---------------------------------------------------------
# 12. LAYOUT
# ---------------------------------------------------------
fig.update_layout(
    title="Embedding Learning Simulator<br><sup>Initial random vectors</sup>",
    scene=dict(
        xaxis_title="Dim 1",
        yaxis_title="Dim 2",
        zaxis_title="Dim 3",
        bgcolor="white"
    ),
    height=850,
    margin=dict(l=20, r=220, t=200, b=20),
    showlegend=False,
    updatemenus=[
        {
            "type": "buttons",
            "direction": "left",
            "x": 0.02,
            "y": 1.10,
            "showactive": False,
            "buttons": [
                {
                    "label": "Play",
                    "method": "animate",
                    "args": [
                        None,
                        {
                            "frame": {"duration": 500, "redraw": True},
                            "transition": {"duration": 200},
                            "fromcurrent": True
                        }
                    ]
                },
                {
                    "label": "Pause",
                    "method": "animate",
                    "args": [
                        [None],
                        {
                            "frame": {"duration": 0, "redraw": False},
                            "transition": {"duration": 0},
                            "mode": "immediate"
                        }
                    ]
                }
            ]
        }
    ],
    sliders=[
        {
            "active": 0,
            "currentvalue": {"prefix": "Step: "},
            "pad": {"t": 30},
            "steps": slider_steps
        }
    ],
    annotations=[
        dict(
            text=legend_text,
            x=1.02,
            y=0.98,
            xref="paper",
            yref="paper",
            showarrow=False,
            align="left",
            bordercolor="#d1d5db",
            borderwidth=1,
            bgcolor="white",
            font=dict(size=12)
        ),
        dict(
            text=build_vector_display_text(history[0], tracked_words),
            x=1.02,
            y=0.68,
            xref="paper",
            yref="paper",
            showarrow=False,
            align="left",
            bordercolor="#d1d5db",
            borderwidth=1,
            bgcolor="white",
            font=dict(size=12, family="Courier New")
        )
    ]
)

# ---------------------------------------------------------
# 13. PRINT NEAREST NEIGHBORS AFTER TRAINING
# ---------------------------------------------------------
final_positions = history[-1]

print("\nNearest neighbors after training:\n")

for target in ["engine", "battery", "tire", "service"]:
    print(f"{target.upper()}:")
    for w, sim in nearest_words(final_positions, target, top_n=5):
        print(f"  {w:<14} similarity = {sim:.3f}")
    print()

# ---------------------------------------------------------
# 14. SHOW
# ---------------------------------------------------------
fig.show()