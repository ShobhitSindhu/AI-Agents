import numpy as np
import plotly.graph_objects as go
from plotly.subplots import make_subplots

# =========================================================
# 5-POINT EMBEDDING LEARNING DEMO
# ---------------------------------------------------------
# Purpose:
# - Show only 5 related words
# - Show how math pulls them closer
# - Left side: 2D geometry
# - Right side: live math explanation
# - Slider + Play/Pause
# =========================================================

# ---------------------------------------------------------
# 1. WORDS AND INITIAL 2D VECTORS
# ---------------------------------------------------------
words = ["engine", "motor", "coolant", "radiator", "overheating"]
word_to_idx = {w: i for i, w in enumerate(words)}

# Fixed starting points so explanation is stable
positions = np.array([
    [2.0, 5.0],   # engine
    [7.0, 6.0],   # motor
    [4.0, 1.0],   # coolant
    [8.0, 2.0],   # radiator
    [1.0, 2.0],   # overheating
], dtype=float)

# ---------------------------------------------------------
# 2. TRAINING SENTENCES
# ---------------------------------------------------------
sentences = [
    ["engine", "overheating", "coolant"],
    ["motor", "engine", "radiator"],
    ["radiator", "coolant", "overheating"],
    ["motor", "overheating", "engine"]
]

learning_rate = 0.50

# ---------------------------------------------------------
# 3. HELPERS
# ---------------------------------------------------------
def euclidean_distance(a, b):
    return float(np.linalg.norm(a - b))

def format_vec(v):
    return f"[{v[0]:.3f}, {v[1]:.3f}]"

def build_math_text(old_pos, new_pos, sentence, lr):
    idxs = [word_to_idx[w] for w in sentence]
    active_old = old_pos[idxs]
    centroid = active_old.mean(axis=0)

    lines = []
    lines.append("<b>Current sentence</b><br>")
    lines.append(" + ".join(sentence) + "<br><br>")

    lines.append(f"<b>Learning rate</b><br>{lr:.2f}<br><br>")
    lines.append("<b>Active vectors before update</b><br>")
    for w in sentence:
        v = old_pos[word_to_idx[w]]
        lines.append(f"{w}: {format_vec(v)}<br>")
    lines.append("<br>")

    lines.append("<b>Centroid</b><br>")
    lines.append(f"{format_vec(centroid)}<br><br>")

    lines.append("<b>Update rule</b><br>")
    lines.append("new = old + lr × (centroid − old)<br><br>")

    lines.append("<b>Vectors after update</b><br>")
    for w in sentence:
        ov = old_pos[word_to_idx[w]]
        nv = new_pos[word_to_idx[w]]
        lines.append(f"{w}: {format_vec(ov)} → {format_vec(nv)}<br>")
    lines.append("<br>")

    # Show one pair distance before and after using first two active words
    if len(sentence) >= 2:
        w1, w2 = sentence[0], sentence[1]
        old_d = euclidean_distance(old_pos[word_to_idx[w1]], old_pos[word_to_idx[w2]])
        new_d = euclidean_distance(new_pos[word_to_idx[w1]], new_pos[word_to_idx[w2]])
        lines.append("<b>Distance example</b><br>")
        lines.append(f"Before: dist({w1}, {w2}) = {old_d:.3f}<br>")
        lines.append(f"After: dist({w1}, {w2}) = {new_d:.3f}<br><br>")

    lines.append("<b>Interpretation</b><br>")
    lines.append("Words appearing together move closer in vector space.")

    return "".join(lines)

def update_positions(old_pos, sentence, lr=0.5):
    new_pos = old_pos.copy()
    idxs = [word_to_idx[w] for w in sentence]

    centroid = old_pos[idxs].mean(axis=0)
    for i in idxs:
        new_pos[i] = old_pos[i] + lr * (centroid - old_pos[i])

    return new_pos

# ---------------------------------------------------------
# 4. BUILD HISTORY
# ---------------------------------------------------------
history = [positions.copy()]
step_titles = ["Initial random-style 2D vectors"]
math_panels = [
    "<b>Initial state</b><br>"
    "All points are scattered.<br><br>"
    "No learning has happened yet.<br><br>"
    "When a sentence appears, only the active words move toward their centroid."
]
active_sets = [set()]

current = positions.copy()
for step_num, sentence in enumerate(sentences, start=1):
    old_state = current.copy()
    current = update_positions(current, sentence, learning_rate)

    history.append(current.copy())
    step_titles.append(f"Step {step_num}: {' + '.join(sentence)}")
    math_panels.append(build_math_text(old_state, current, sentence, learning_rate))
    active_sets.append(set(sentence))

# ---------------------------------------------------------
# 5. FIGURE SETUP
# ---------------------------------------------------------
fig = make_subplots(
    rows=1,
    cols=2,
    column_widths=[0.58, 0.42],
    specs=[[{"type": "scatter"}, {"type": "scatter"}]],
    horizontal_spacing=0.06,
    subplot_titles=("2D Embedding Space", "Math View")
)

# Initial left scatter
initial_active = active_sets[0]
marker_sizes = [18 if w in initial_active else 14 for w in words]
marker_colors = ["crimson" if w in initial_active else "royalblue" for w in words]

fig.add_trace(
    go.Scatter(
        x=history[0][:, 0],
        y=history[0][:, 1],
        mode="markers+text",
        text=words,
        textposition="top center",
        marker=dict(size=marker_sizes, color=marker_colors),
        hovertemplate="<b>%{text}</b><br>x=%{x:.3f}<br>y=%{y:.3f}<extra></extra>"
    ),
    row=1, col=1
)

# Right text panel as annotation placeholder trace
fig.add_trace(
    go.Scatter(
        x=[0],
        y=[0],
        mode="text",
        text=[""],
        showlegend=False,
        hoverinfo="skip"
    ),
    row=1, col=2
)

# ---------------------------------------------------------
# 6. FRAMES
# ---------------------------------------------------------
frames = []

for i, pos in enumerate(history):
    active = active_sets[i]
    sizes = [20 if w in active else 14 for w in words]
    colors_now = ["crimson" if w in active else "royalblue" for w in words]

    frames.append(
        go.Frame(
            data=[
                go.Scatter(
                    x=pos[:, 0],
                    y=pos[:, 1],
                    mode="markers+text",
                    text=words,
                    textposition="top center",
                    marker=dict(size=sizes, color=colors_now),
                    hovertemplate="<b>%{text}</b><br>x=%{x:.3f}<br>y=%{y:.3f}<extra></extra>"
                ),
                go.Scatter(
                    x=[0],
                    y=[0],
                    mode="text",
                    text=[""],
                    showlegend=False,
                    hoverinfo="skip"
                )
            ],
            name=str(i),
            layout=go.Layout(
                title={
                    "text": f"5-Point Embedding Learning Demo<br><sup>{step_titles[i]}</sup>",
                    "x": 0.5
                },
                annotations=[
                    dict(
                        x=0.80,
                        y=0.50,
                        xref="paper",
                        yref="paper",
                        text=math_panels[i],
                        showarrow=False,
                        align="left",
                        bordercolor="#d1d5db",
                        borderwidth=1,
                        bgcolor="white",
                        font=dict(size=13, family="Courier New")
                    )
                ]
            )
        )
    )

fig.frames = frames

# ---------------------------------------------------------
# 7. SLIDER
# ---------------------------------------------------------
slider_steps = []
for i in range(len(history)):
    slider_steps.append({
        "args": [
            [str(i)],
            {
                "frame": {"duration": 700, "redraw": True},
                "mode": "immediate",
                "transition": {"duration": 250}
            }
        ],
        "label": str(i),
        "method": "animate"
    })

# ---------------------------------------------------------
# 8. LAYOUT
# ---------------------------------------------------------
fig.update_layout(
    title={
        "text": "5-Point Embedding Learning Demo<br><sup>Initial random-style 2D vectors</sup>",
        "x": 0.5,
        "y": 0.97
    },
    height=760,
    width=1280,
    margin=dict(l=40, r=40, t=110, b=40),
    showlegend=False,
    plot_bgcolor="white",
    paper_bgcolor="white",
    updatemenus=[
        {
            "type": "buttons",
            "direction": "left",
            "x": 0.02,
            "y": 1.15,
            "xanchor": "left",
            "yanchor": "top",
            "showactive": False,
            "buttons": [
                {
                    "label": "Play",
                    "method": "animate",
                    "args": [
                        None,
                        {
                            "frame": {"duration": 1200, "redraw": True},
                            "transition": {"duration": 350},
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
            "pad": {"t": 25},
            "steps": slider_steps
        }
    ],
    annotations=[
        dict(
            x=0.80,
            y=0.50,
            xref="paper",
            yref="paper",
            text=math_panels[0],
            showarrow=False,
            align="left",
            bordercolor="#d1d5db",
            borderwidth=1,
            bgcolor="white",
            font=dict(size=13, family="Courier New")
        )
    ]
)

# Left plot axis styling
fig.update_xaxes(
    title_text="X Dimension",
    showgrid=True,
    gridcolor="#e5e7eb",
    zeroline=True,
    zerolinecolor="#9ca3af",
    row=1, col=1
)
fig.update_yaxes(
    title_text="Y Dimension",
    showgrid=True,
    gridcolor="#e5e7eb",
    zeroline=True,
    zerolinecolor="#9ca3af",
    row=1, col=1
)

# Hide the fake right subplot axes
fig.update_xaxes(visible=False, row=1, col=2)
fig.update_yaxes(visible=False, row=1, col=2)

# ---------------------------------------------------------
# 9. SHOW
# ---------------------------------------------------------
fig.show()