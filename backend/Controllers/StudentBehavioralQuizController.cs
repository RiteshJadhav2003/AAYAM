using AayamApi.Data;
using AayamApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace AayamApi.Controllers
{
    [ApiController]
    [Route("api/student/behavioral-quizzes")]
    public class StudentBehavioralQuizController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public StudentBehavioralQuizController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // 1. INITIALIZE OR RESUME QUIZ SESSION
        // 1. INITIALIZE OR RESUME QUIZ SESSION
        // 1. INITIALIZE OR RESUME QUIZ SESSION (RETAKE ALLOWED VERSION)
        [HttpPost("{quizId}/start")]
        public async Task<IActionResult> StartQuiz([FromRoute] int quizId, [FromQuery] int userId)
        {
            var quiz = await _context.BehavioralQuizzes.FindAsync(quizId);
            if (quiz == null || !quiz.IsActive)
                return NotFound(new { message = "Quiz configuration not found or inactive." });

            // 1️⃣ Fetch ALL active sessions currently "InProgress" for this user & quiz
            var inProgressSessions = await _context.BehavioralQuizResponses
                .Where(r => r.BehavioralQuizId == quizId && r.UserId == userId && r.Status == "InProgress")
                .OrderByDescending(r => r.StartedAt)
                .ToListAsync();

            if (inProgressSessions.Any())
            {
                var primarySession = inProgressSessions[0];

                // Expire any secondary/duplicate InProgress sessions
                for (int i = 1; i < inProgressSessions.Count; i++)
                {
                    inProgressSessions[i].Status = "Expired";
                }

                // Calculate if time is completely exhausted
                var elapsedMinutes = (DateTime.UtcNow - primarySession.StartedAt).TotalMinutes;
                if (elapsedMinutes >= quiz.DurationInMinutes)
                {
                    primarySession.Status = "Expired";
                    await _context.SaveChangesAsync();

                    return BadRequest(new { message = "Your previous attempt expired. Please restart the quiz from the hub.", status = "Expired" });
                }

                await _context.SaveChangesAsync();

                // Return existing session back to React to resume timer
                return Ok(new { session = primarySession, remainingSeconds = (quiz.DurationInMinutes * 60) - (int)(elapsedMinutes * 60) });
            }

            // 2️⃣ ANTI-LOOP GUARD RAIL: Check if they literally JUST submitted a test within the last 15 seconds
            var justSubmitted = await _context.BehavioralQuizResponses
                .Where(r => r.BehavioralQuizId == quizId && r.UserId == userId && r.Status == "Submitted")
                .OrderByDescending(r => r.SubmittedAt)
                .FirstOrDefaultAsync();

            if (justSubmitted != null && justSubmitted.SubmittedAt.HasValue && (DateTime.UtcNow - justSubmitted.SubmittedAt.Value).TotalSeconds < 15)
            {
                return BadRequest(new
                {
                    message = "Redirecting you back to your history module evaluation hub...",
                    status = "JustSubmittedLoopProtection"
                });
            }

            // 3️⃣ Spin up a NEW retake attempt row!
            var newSession = new BehavioralQuizResponse
            {
                BehavioralQuizId = quizId,
                UserId = userId,
                StartedAt = DateTime.UtcNow,
                Status = "InProgress",
                AnswersJson = "{}",
                GeminiAnalysis = ""
            };

            _context.BehavioralQuizResponses.Add(newSession);
            await _context.SaveChangesAsync();

            return Ok(new { session = newSession, remainingSeconds = quiz.DurationInMinutes * 60 });
        }

        // 2. SUBMIT QUIZ ANSWERS AND CALL GEMINI STUDIO API
        [HttpPost("submit/{responseId}")]
        public async Task<IActionResult> SubmitQuizAnswers([FromRoute] int responseId, [FromBody] QuizSubmissionPayload payload)
        {
            try
            {
                var quizResponse = await _context.BehavioralQuizResponses
                    .FirstOrDefaultAsync(r => r.Id == responseId);

                if (quizResponse == null)
                    return NotFound(new { message = $"Assessment session context (ID: {responseId}) was not found." });

                if (quizResponse.Status == "Submitted")
                    return BadRequest(new { message = "This assessment record has already been submitted." });

                quizResponse.AnswersJson = JsonSerializer.Serialize(payload.Answers);

                var quiz = await _context.BehavioralQuizzes
                    .Include(q => q.Questions)
                    .FirstOrDefaultAsync(q => q.Id == quizResponse.BehavioralQuizId);

                var qaList = new List<string>();
                foreach (var answer in payload.Answers)
                {
                    if (int.TryParse(answer.Key, out int qId))
                    {
                        var questionObj = quiz?.Questions.FirstOrDefault(q => q.Id == qId);
                        if (questionObj != null)
                        {
                            qaList.Add($"Question: \"{questionObj.QuestionText}\"\nCandidate Selection: \"{answer.Value}\"");
                        }
                    }
                }
                string structuredQA = string.Join("\n\n", qaList);

                string rawGeminiOutput = await CallGeminiStudioApi(structuredQA, quiz?.Title ?? "Behavioral Quiz");

                string cleanedAnalysis = rawGeminiOutput;
                if (!string.IsNullOrEmpty(cleanedAnalysis))
                {
                    cleanedAnalysis = Regex.Replace(cleanedAnalysis, @"^```[a-zA-Z]*\s*\n|```$", "").Trim();
                }

                quizResponse.GeminiAnalysis = cleanedAnalysis;
                quizResponse.SubmittedAt = DateTime.UtcNow;
                quizResponse.Status = "Submitted";

                // Expire any orphaned InProgress sessions for this quiz & user
                var orphanedSessions = await _context.BehavioralQuizResponses
                    .Where(r => r.BehavioralQuizId == quizResponse.BehavioralQuizId && r.UserId == quizResponse.UserId && r.Id != quizResponse.Id && r.Status == "InProgress")
                    .ToListAsync();

                foreach (var s in orphanedSessions)
                {
                    s.Status = "Expired";
                }

                await _context.SaveChangesAsync();

                return Ok(new { message = "Assessment submitted and analyzed successfully.", responseId = quizResponse.Id });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Pipeline validation crashed.", error = ex.Message });
            }
        }

        // 3. FETCH STUDENT ASSESSMENT PAST SUMMARY RECORDS
        [HttpGet("history")]
        public async Task<IActionResult> GetStudentHistory([FromQuery] int userId)
        {
            var inProgressSessions = await _context.BehavioralQuizResponses
                .Include(r => r.BehavioralQuiz)
                .Where(r => r.UserId == userId && r.Status == "InProgress")
                .ToListAsync();

            bool updated = false;
            foreach (var s in inProgressSessions)
            {
                if (s.BehavioralQuiz != null && (DateTime.UtcNow - s.StartedAt).TotalMinutes >= s.BehavioralQuiz.DurationInMinutes)
                {
                    s.Status = "Expired";
                    updated = true;
                }
            }
            if (updated)
            {
                await _context.SaveChangesAsync();
            }
            var history = await _context.BehavioralQuizResponses
                .Where(r => r.UserId == userId)
                .Include(r => r.BehavioralQuiz)
                .OrderByDescending(r => r.SubmittedAt ?? r.StartedAt)
                .Select(r => new {
                    r.Id,
                    r.BehavioralQuizId,
                    QuizTitle = r.BehavioralQuiz.Title,
                    ImageUrl = r.BehavioralQuiz.ImageUrl,
                    r.StartedAt,
                    r.SubmittedAt,
                    r.Status
                })
                .ToListAsync();

            return Ok(history);
        }

        // 4. FETCH COMPLETED ASSESSMENT REPORT DETAILS
        [HttpGet("report/{responseId}")]
        public async Task<IActionResult> GetReportDetails([FromRoute] int responseId)
        {
            var record = await _context.BehavioralQuizResponses
                .Include(r => r.BehavioralQuiz)
                .FirstOrDefaultAsync(r => r.Id == responseId);

            if (record == null) return NotFound(new { message = "Assessment report data not found." });
            return Ok(record);
        }

        // 🚀 OFFICIAL GEMINI HTTP INTEGRATION PIPELINE
        private async Task<string> CallGeminiStudioApi(string structuredQA, string quizTitle)
        {
            var apiKey = _configuration["Gemini:ApiKey"];
            var modelName = _configuration["Gemini:Model"] ?? "gemini-3.1-flash-lite"; // Falls back cleanly if configuration node is unmapped

            if (string.IsNullOrEmpty(apiKey))
            {
                throw new Exception("Gemini API key is not configured in appsettings.json.");
            }

            using var httpClient = new HttpClient();
            httpClient.Timeout = TimeSpan.FromSeconds(30);

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{modelName}:generateContent?key={apiKey}";

            var promptText = $@"
You are a distinguished Industrial-Organizational Psychologist. 
Analyze the candidate's answers below from the Behavioral Evaluation Quiz titled '{quizTitle}'.

Candidate's Answers:
{structuredQA}

Evaluate the candidate and generate a professional, structured JSON report containing:
- An Overall Behavioral Score (integer 0-100)
- Detailed score breakdown for critical soft-skills (Leadership, Adaptability, Communication, Resilience, Problem Solving)
- Core Strengths observed
- Key Areas for Improvement
- A comprehensive psychological executive critique summary.

IMPORTANT: Respond ONLY with a valid, clean JSON object. Do not include any conversational text outside of the JSON structure.";

            var payload = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = promptText }
                        }
                    }
                }
            };

            var jsonPayload = JsonSerializer.Serialize(payload);
            var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

            var response = await httpClient.PostAsync(url, content);
            if (!response.IsSuccessStatusCode)
            {
                var errorResponse = await response.Content.ReadAsStringAsync();
                throw new Exception($"Gemini HTTP Handshake Failed: {response.StatusCode} - {errorResponse}");
            }

            var responseString = await response.Content.ReadAsStringAsync();

            using var doc = JsonDocument.Parse(responseString);
            var root = doc.RootElement;
            var textResult = root.GetProperty("candidates")[0]
                                 .GetProperty("content")
                                 .GetProperty("parts")[0]
                                 .GetProperty("text")
                                 .GetString();

            return textResult ?? "{}";
        }
    }

    public class QuizSubmissionPayload
    {
        public Dictionary<string, string> Answers { get; set; } = new Dictionary<string, string>();
        public int AbsoluteScore { get; set; }
    }
}