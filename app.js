// ============================================
// API Configuration
// ============================================
const API_BASE_URL = 'http://localhost:3000';

// Global state
let currentStandard = 'speechace';
let studentData = null;

// ============================================
// Score Conversion Functions
// ============================================

/**
 * Convert 0-9 score to CEFR level
 */
function scoreToCEFR(score) {
    if (score >= 8.5) return 'C2';
    if (score >= 7.5) return 'C1';
    if (score >= 6.5) return 'B2';
    if (score >= 5.5) return 'B1';
    if (score >= 4) return 'A2';
    return 'A1';
}

/**
 * Convert 0-9 score to IELTS band
 */
function scoreToIELTS(score) {
    return score.toFixed(1);
}

/**
 * Get score display based on current standard
 */
function getScoreDisplay(score, standard = currentStandard) {
    switch (standard) {
        case 'cefr':
            return scoreToCEFR(score);
        case 'ielts':
            return scoreToIELTS(score);
        default:
            return score.toFixed(1);
    }
}

// ============================================
// Color and Feedback Functions
// ============================================

/**
 * Get color class based on score
 */
function getScoreColorClass(score) {
    if (score >= 8) return 'score-excellent';
    if (score >= 6) return 'score-good';
    return 'score-needs-improvement';
}

/**
 * Get feedback message based on overall score
 */
function getOverallFeedback(score) {
    if (score > 8) {
        return "Excellent performance with strong control. You have demonstrated outstanding proficiency across all areas of speaking assessment. Your ability to articulate clearly, maintain fluency, use advanced vocabulary, and apply grammatical structures correctly shows a high level of competence. Continue practicing to maintain this excellent standard.";
    } else if (score >= 6) {
        return "Good performance with minor inaccuracies. You show solid competence and effective communication skills with room for refinement. Your speaking demonstrates good control of language, though there may be occasional hesitations or minor errors. Focus on building consistency and expanding your range to reach the next level.";
    } else {
        return "Needs improvement. Focus on building stronger foundations in key skill areas. While you show potential, there are significant areas requiring development to achieve effective communication. Regular practice in pronunciation clarity, speech fluency, vocabulary expansion, and grammatical accuracy will help you progress. Consider targeted exercises in your weaker areas.";
    }
}

/**
 * Get detailed skill feedback
 */
function getDetailedSkillFeedback(skillName, score, feedback) {
    const scoreLevel = score >= 8 ? 'excellent' : score >= 6 ? 'good' : 'developing';

    const templates = {
        excellent: `Your ${skillName.toLowerCase()} demonstrates excellent proficiency. ${feedback} This is a strong area showing advanced competence. Maintain this level through continued practice and exposure to diverse speaking contexts.`,
        good: `Your ${skillName.toLowerCase()} shows good competence overall. ${feedback} With focused practice on specific weak points, you can elevate this skill to an excellent level. Consider recording yourself and analyzing areas for improvement.`,
        developing: `Your ${skillName.toLowerCase()} requires further development. ${feedback} This is an important area to focus on in your studies. Regular targeted practice, feedback from instructors, and exposure to native speaker models will help you improve significantly.`
    };

    return templates[scoreLevel];
}

// ============================================
// DOM Update Functions
// ============================================

/**
 * Update student information header
 */
function updateStudentInfo(data) {
    document.getElementById('studentName').textContent = data.name;
    document.getElementById('studentId').textContent = data.studentId;
    document.getElementById('assessmentDate').textContent = formatDate(data.assessmentDate);
}

/**
 * Update score badge
 */
function updateScoreBadge(score) {
    const badgeScore = document.getElementById('badgeScore');
    const badgeLabel = document.getElementById('badgeLabel');

    badgeScore.textContent = getScoreDisplay(score);

    if (currentStandard === 'cefr') {
        badgeLabel.textContent = 'CEFR Level';
    } else if (currentStandard === 'ielts') {
        badgeLabel.textContent = 'IELTS Band';
    } else {
        badgeLabel.textContent = 'Overall Score';
    }
}

/**
 * Update skill progress bar
 */
function updateSkillProgress(skillName, skillData) {
    const skillLower = skillName.toLowerCase();
    const scoreDisplay = document.getElementById(`${skillLower}ScoreDisplay`);
    const progressBar = document.getElementById(`${skillLower}Bar`);

    scoreDisplay.textContent = getScoreDisplay(skillData.score);

    const percentage = (skillData.score / skillData.maxScore) * 100;
    progressBar.style.width = `${percentage}%`;

    // Apply color class
    progressBar.className = `horizontal-progress-fill ${getScoreColorClass(skillData.score)}`;
}

/**
 * Update all feedback sections
 */
function updateFeedbackSections(data) {
    // Overall feedback
    document.getElementById('overallFeedback').textContent = getOverallFeedback(data.overallScore);

    // Individual skill feedback
    const skills = ['pronunciation', 'fluency', 'vocabulary', 'grammar'];
    skills.forEach(skill => {
        const skillData = data.skills[skill];
        const detailedFeedback = getDetailedSkillFeedback(
            skill.charAt(0).toUpperCase() + skill.slice(1),
            skillData.score,
            skillData.feedback
        );
        document.getElementById(`${skill}Feedback`).textContent = detailedFeedback;
    });
}

/**
 * Update detailed metrics
 */
function updateDetailedMetrics(metrics) {
    const metricNames = ['wordAccuracy', 'sentenceAccuracy', 'coherence', 'taskCompletion'];

    metricNames.forEach(name => {
        const value = metrics[name];
        document.getElementById(name).textContent = `${value}%`;
        document.getElementById(`${name}Bar`).style.width = `${value}%`;
    });
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// ============================================
// Chart Functions
// ============================================
let radarChart = null;
let barChart = null;

function createRadarChart(skills) {
    const ctx = document.getElementById('radarChart');

    if (radarChart) {
        radarChart.destroy();
    }

    radarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Pronunciation', 'Fluency', 'Vocabulary', 'Grammar'],
            datasets: [{
                label: 'Score',
                data: [
                    skills.pronunciation.score,
                    skills.fluency.score,
                    skills.vocabulary.score,
                    skills.grammar.score
                ],
                backgroundColor: 'rgba(0, 188, 212, 0.2)',
                borderColor: '#00bcd4',
                borderWidth: 2,
                pointBackgroundColor: '#00bcd4',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#00bcd4',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 9,
                    ticks: {
                        stepSize: 1,
                        color: '#666666',
                        backdropColor: 'transparent'
                    },
                    grid: {
                        color: '#e0e0e0'
                    },
                    pointLabels: {
                        color: '#333333',
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(51, 51, 51, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#00bcd4',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function (context) {
                            return `Score: ${context.parsed.r}/9`;
                        }
                    }
                }
            }
        }
    });
}

function createBarChart(skills) {
    const ctx = document.getElementById('barChart');

    if (barChart) {
        barChart.destroy();
    }

    const skillsArray = [
        { name: 'Pronunciation', score: skills.pronunciation.score },
        { name: 'Fluency', score: skills.fluency.score },
        { name: 'Vocabulary', score: skills.vocabulary.score },
        { name: 'Grammar', score: skills.grammar.score }
    ];

    barChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: skillsArray.map(s => s.name),
            datasets: [{
                label: 'Score',
                data: skillsArray.map(s => s.score),
                backgroundColor: [
                    'rgba(0, 188, 212, 0.8)',
                    'rgba(76, 175, 80, 0.8)',
                    'rgba(255, 152, 0, 0.8)',
                    'rgba(156, 39, 176, 0.8)'
                ],
                borderColor: [
                    '#00bcd4',
                    '#4caf50',
                    '#ff9800',
                    '#9c27b0'
                ],
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 9,
                    ticks: {
                        stepSize: 1,
                        color: '#666666'
                    },
                    grid: {
                        color: '#e0e0e0'
                    }
                },
                x: {
                    ticks: {
                        color: '#333333',
                        font: {
                            weight: '600'
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(51, 51, 51, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#00bcd4',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function (context) {
                            return `Score: ${context.parsed.y}/9`;
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// Tab Switching
// ============================================
function setupTabSwitching() {
    const tabs = document.querySelectorAll('.tab-button');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));

            // Add active class to clicked tab
            tab.classList.add('active');

            // Update current standard
            currentStandard = tab.dataset.standard;

            // Refresh displays with new standard
            if (studentData) {
                updateScoreBadge(studentData.overallScore);
                updateSkillProgress('pronunciation', studentData.skills.pronunciation);
                updateSkillProgress('fluency', studentData.skills.fluency);
                updateSkillProgress('vocabulary', studentData.skills.vocabulary);
                updateSkillProgress('grammar', studentData.skills.grammar);
            }
        });
    });
}

// ============================================
// Data Fetching
// ============================================
async function fetchStudentData() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/student`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching student data:', error);
        throw error;
    }
}

// ============================================
// Initialization
// ============================================
async function initializeApp() {
    const loadingOverlay = document.getElementById('loadingOverlay');

    try {
        // Fetch data
        studentData = await fetchStudentData();

        // Update UI
        updateStudentInfo(studentData);
        updateScoreBadge(studentData.overallScore);

        // Update skill progress bars
        updateSkillProgress('pronunciation', studentData.skills.pronunciation);
        updateSkillProgress('fluency', studentData.skills.fluency);
        updateSkillProgress('vocabulary', studentData.skills.vocabulary);
        updateSkillProgress('grammar', studentData.skills.grammar);

        // Update feedback sections
        updateFeedbackSections(studentData);

        // Update detailed metrics
        updateDetailedMetrics(studentData.detailedScores);

        // Create charts
        createRadarChart(studentData.skills);
        createBarChart(studentData.skills);

        // Setup tab switching
        setupTabSwitching();

        // Hide loading overlay
        setTimeout(() => {
            loadingOverlay.classList.add('hidden');
        }, 500);

    } catch (error) {
        console.error('Failed to initialize app:', error);
        loadingOverlay.innerHTML = `
            <div style="text-align: center;">
                <p style="color: #f44336; font-size: 1.2rem; margin-bottom: 1rem;">⚠️ Failed to load assessment data</p>
                <p style="color: #666666;">Please make sure the server is running on ${API_BASE_URL}</p>
                <button onclick="location.reload()" style="margin-top: 1.5rem; padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #00bcd4 0%, #0097a7 100%); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Retry</button>
            </div>
        `;
    }
}

// ============================================
// Event Listeners
// ============================================
document.addEventListener('DOMContentLoaded', initializeApp);

// Handle window resize for charts
window.addEventListener('resize', () => {
    if (radarChart) radarChart.resize();
    if (barChart) barChart.resize();
});
