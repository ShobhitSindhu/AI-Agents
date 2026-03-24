import numpy as np
import plotly.graph_objects as go

# =========================================================
# EMBEDDING LEARNING SIMULATOR
# =========================================================
# Purpose:
# - Start with random 3D vectors for words
# - Repeatedly train across multiple epochs
# - Words appearing in similar contexts move closer
# - Small repulsion prevents total collapse
# - Small noise keeps the movement alive
#
# This is a TEACHING SIMULATION, not full transformer training.
# =========================================================

# -----------------------------
# 1. WORD GROUPS
# -----------------------------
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

words = [w for group_words in groups.values() for w in group_words]
word_to_idx = {w: i for i, w in enumerate(words)}

# -----------------------------
# 2. TRAINING SENTENCES
# -----------------------------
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

# -----------------------------
# 3. INITIAL RANDOM VECTORS
# -----------------------------
np.random.seed(42)
positions = np.random.randn(len(words), 3)

# -----------------------------
# 4. COLORS
# -----------------------------
group_colors = {
    "Engine/Heat": "blue",
    "Battery/Electrical": "orange",
    "Tire/Wheel": "green",
    "Service/Dealership": "purple",
    "Noise/Other": "gray"
}

word_group = {}
for group_name, group_words in groups.items():
    for word in group_words:
        word_group[word] = group_name

colors = [group_colors[word_group[w]] for w in words]

# -----------------------------
# 5. TRAINING RULE
# -----------------------------
def update_positions(pos, sentence, lr=0.35, repulsion=0.002, center_pull=0.01, noise_scale=0.01):
    """
    Simple teaching rule:
    1. Pull all words in the current sentence toward their centroid
    2. Add mild repulsion across all points so they don't collapse
    3. Add a slight pull to center to keep cloud in view
    4. Add tiny noise so the system feels alive
    """
    idxs = [word_to_idx[w] for w in sentence]

    # Pull sentence words toward local centroid
    centroid = pos[idxs].mean(axis=0)
    for i in idxs:
        pos[i] += lr * (centroid - pos[i])

    # Repulsion for all words
    for i in range(len(pos)):
        diff = pos[i] - pos
        dist2 = np.sum(diff**2, axis=1) + 1e-6
        force = np.sum(diff / dist2[:, None], axis=0)
        pos[i] += repulsion * force

    # Keep the cloud roughly centered
    pos -= center_pull * pos

    # Add slight jitter to simulate ongoing adjustment
    pos += np.random.normal(0, noise_scale, pos.shape)

    return pos

# -----------------------------
# 6. STORE HISTORY ACROSS EPOCHS
# -----------------------------
history = [positions.copy()]
step_labels = ["Initial random vectors"]
active_word_sets = [set()]

epochs = 20

for epoch in range(epochs):
    for sentence in sentences:
        positions = update_positions(
            positions,
            sentence,
            lr=0.35,
            repulsion=0.002,
            center_pull=0.01,
            noise_scale=0.01
        )
        history.append(positions.copy())
        step_labels.append(f"Epoch {epoch + 1}: " + " ".join(sentence))
        active_word_sets.append(set(sentence))

# -----------------------------
# 7. BUILD ANIMATION FRAMES
# -----------------------------
frames = []

for step, pos in enumerate(history):
    current_words = active_word_sets[step]
    sizes = [18 if w in current_words else 8 for w in words]
    opacities = [1.0 if w in current_words else 0.82 for w in words]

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
                    size=sizes,
                    color=colors,
                    opacity=0.9
                ),
                hovertemplate="<b>%{text}</b><br>x=%{x:.3f}<br>y=%{y:.3f}<br>z=%{z:.3f}<extra></extra>"
            )
        ],
        name=str(step),
        layout=go.Layout(
            title=f"Embedding Learning Simulator<br><sup>{step_labels[step]}</sup>"
        )
    )
    frames.append(frame)

# -----------------------------
# 8. INITIAL FIGURE
# -----------------------------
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
                size=8,
                color=colors,
                opacity=0.85
            ),
            hovertemplate="<b>%{text}</b><br>x=%{x:.3f}<br>y=%{y:.3f}<br>z=%{z:.3f}<extra></extra>"
        )
    ],
    frames=frames
)

# -----------------------------
# 9. SLIDER
# -----------------------------
slider_steps = []
for i in range(len(history)):
    slider_steps.append({
        "args": [
            [str(i)],
            {
                "frame": {"duration": 200, "redraw": True},
                "mode": "immediate",
                "transition": {"duration": 100}
            }
        ],
        "label": str(i),
        "method": "animate"
    })

# -----------------------------
# 10. LAYOUT
# -----------------------------
fig.update_layout(
    title="Embedding Learning Simulator<br><sup>Initial random vectors</sup>",
    scene=dict(
        xaxis_title="Dim 1",
        yaxis_title="Dim 2",
        zaxis_title="Dim 3",
        bgcolor="white"
    ),
    height=850,
    showlegend=False,
    updatemenus=[
        {
            "type": "buttons",
            "direction": "left",
            "x": 0.02,
            "y": 1.08,
            "showactive": False,
            "buttons": [
                {
                    "label": "Play",
                    "method": "animate",
                    "args": [
                        None,
                        {
                            "frame": {"duration": 250, "redraw": True},
                            "transition": {"duration": 120},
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
    margin=dict(l=0, r=0, t=90, b=0)
)

# -----------------------------
# 11. SHOW
# -----------------------------
fig.show()