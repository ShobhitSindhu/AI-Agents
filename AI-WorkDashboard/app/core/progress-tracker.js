const PROGRESS_KEY = "ai_dashboard_progress";

/* Get progress from browser storage */
export function getProgress() {

    const saved = localStorage.getItem(PROGRESS_KEY);

    if (!saved) {
        return [];
    }

    return JSON.parse(saved);
}


/* Mark stage as completed */
export function markStageComplete(stageId) {

    const progress = getProgress();

    if (!progress.includes(stageId)) {

        progress.push(stageId);

        localStorage.setItem(
            PROGRESS_KEY,
            JSON.stringify(progress)
        );
    }
}


/* Check if stage completed */
export function isStageComplete(stageId) {

    const progress = getProgress();

    return progress.includes(stageId);
}


/* Reset progress */
export function resetProgress() {

    localStorage.removeItem(PROGRESS_KEY);

}