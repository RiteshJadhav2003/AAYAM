using AayamApi.Data;
using AayamApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AayamApi.Controllers
{
    [ApiController]
    
    [Route("api/admin/behavioral-quizzes")]
    public class AdminBehavioralQuizController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminBehavioralQuizController(AppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // 1. QUIZ CRUD OPERATIONS
        // ==========================================

        // GET: api/admin/behavioral-quiz
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BehavioralQuiz>>> GetAllQuizzes()
        {
            return await _context.BehavioralQuizzes
                .Include(q => q.Questions)
                .OrderByDescending(q => q.CreatedAt)
                .ToListAsync();
        }

        // GET: api/admin/behavioral-quiz/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<BehavioralQuiz>> GetQuizById(int id)
        {
            var quiz = await _context.BehavioralQuizzes
                .Include(q => q.Questions)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null)
                return NotFound(new { message = "Behavioral Quiz not found." });

            return quiz;
        }


        // POST: api/admin/behavioral-quizzes
        [HttpPost]
        public async Task<ActionResult<BehavioralQuiz>> CreateQuiz([FromBody] BehavioralQuiz quiz)
        {
            if (quiz == null)
                return BadRequest(new { message = "Request payload body cannot be read or is null." });

            // 1. Force clear validation tracking blocks completely 
            ModelState.Clear();

            // 2. Fallback assignment values for mandatory schema constraints
            if (string.IsNullOrWhiteSpace(quiz.Title))
                return BadRequest(new { message = "The Title field is strictly required." });

            // 3. Business Logic Unique Check
            bool titleExists = await _context.BehavioralQuizzes
                .AnyAsync(q => q.Title.ToLower() == quiz.Title.ToLower().Trim());

            if (titleExists)
                return BadRequest(new { message = $"A quiz with the title '{quiz.Title}' already exists." });

            try
            {
                quiz.Id = 0; // Let SQLite handle auto-increment
                quiz.CreatedAt = DateTime.UtcNow;
                quiz.Questions = new List<BehavioralQuestion>(); // Clean relation setup

                _context.BehavioralQuizzes.Add(quiz);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetQuizById), new { id = quiz.Id }, quiz);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Database save crash.", details = ex.Message });
            }
        }

        // PUT: api/admin/behavioral-quiz/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuiz(int id, [FromBody] BehavioralQuiz updatedQuiz)
        {
            if (id != updatedQuiz.Id)
                return BadRequest(new { message = "Quiz ID mismatch." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var existingQuiz = await _context.BehavioralQuizzes.FindAsync(id);
            if (existingQuiz == null)
                return NotFound(new { message = $"Quiz with ID {id} not found." });

            // Business Logic: Enforce unique title among OTHER quizzes
            bool titleExists = await _context.BehavioralQuizzes
                .AnyAsync(q => q.Title.ToLower() == updatedQuiz.Title.ToLower().Trim() && q.Id != id);

            if (titleExists)
                return BadRequest(new { message = $"Another quiz with the title '{updatedQuiz.Title}' already exists." });

            // Map updated properties safely
            existingQuiz.Title = updatedQuiz.Title.Trim();
            existingQuiz.Description = updatedQuiz.Description;
            existingQuiz.ImageUrl = updatedQuiz.ImageUrl;
            existingQuiz.DurationInMinutes = updatedQuiz.DurationInMinutes;
            existingQuiz.TotalQuestionsAllowed = updatedQuiz.TotalQuestionsAllowed;
            existingQuiz.IsActive = updatedQuiz.IsActive;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.BehavioralQuizzes.Any(e => e.Id == id))
                    return NotFound(new { message = "Quiz no longer exists." });
                throw;
            }

            return NoContent();
        }

        // DELETE: api/admin/behavioral-quiz/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteQuiz(int id)
        {
            var quiz = await _context.BehavioralQuizzes.FindAsync(id);
            if (quiz == null)
                return NotFound(new { message = "Quiz not found." });

            _context.BehavioralQuizzes.Remove(quiz);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz and all linked questions removed successfully." });
        }

        // ==========================================
        // 2. QUESTION CRUD OPERATIONS
        // ==========================================

        // POST: api/admin/behavioral-quiz/question
        [HttpPost("question")]
        public async Task<ActionResult<BehavioralQuestion>> AddQuestion([FromBody] BehavioralQuestion question)
        {
            if (question == null)
                return BadRequest(new { message = "Invalid question data." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

<<<<<<< HEAD
            var quiz = await _context.BehavioralQuizzes
                .Include(q => q.Questions)
                .FirstOrDefaultAsync(q => q.Id == question.BehavioralQuizId);

            if (quiz == null)
                return BadRequest(new { message = "The target behavioral quiz does not exist." });

            // Enforce Question Limit
            if (quiz.TotalQuestionsAllowed > 0 && quiz.Questions != null && quiz.Questions.Count >= quiz.TotalQuestionsAllowed)
            {
                return BadRequest(new { message = $"Limit Exceeded: This quiz is configured with a limit of {quiz.TotalQuestionsAllowed} question(s). You cannot add more questions." });
            }

=======
            var quizExists = await _context.BehavioralQuizzes.AnyAsync(q => q.Id == question.BehavioralQuizId);
            if (!quizExists)
                return BadRequest(new { message = "The target behavioral quiz does not exist." });

>>>>>>> master
            // Prevent accidental double posts/duplicate question text inside the SAME quiz
            bool questionExistsInQuiz = await _context.BehavioralQuestions
                .AnyAsync(q => q.BehavioralQuizId == question.BehavioralQuizId &&
                               q.QuestionText.ToLower() == question.QuestionText.ToLower().Trim());

            if (questionExistsInQuiz)
                return BadRequest(new { message = "This question text already exists in this quiz." });

            question.QuestionText = question.QuestionText.Trim();
            _context.BehavioralQuestions.Add(question);
            await _context.SaveChangesAsync();

            return Ok(question);
        }

        // PUT: api/admin/behavioral-quiz/question/{id}
        [HttpPut("question/{id}")]
        public async Task<IActionResult> UpdateQuestion(int id, [FromBody] BehavioralQuestion updatedQuestion)
        {
            if (id != updatedQuestion.Id)
                return BadRequest(new { message = "Question ID mismatch." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var existingQuestion = await _context.BehavioralQuestions.FindAsync(id);
            if (existingQuestion == null)
                return NotFound(new { message = "Question not found." });

            // Prevent updating a question text to match another existing question text inside the same quiz
            bool duplicateText = await _context.BehavioralQuestions
                .AnyAsync(q => q.BehavioralQuizId == updatedQuestion.BehavioralQuizId &&
                               q.QuestionText.ToLower() == updatedQuestion.QuestionText.ToLower().Trim() &&
                               q.Id != id);

            if (duplicateText)
                return BadRequest(new { message = "Another question with this text already exists in this quiz." });

            // Safe property mapping to avoid EF tracking state issues
            existingQuestion.QuestionText = updatedQuestion.QuestionText.Trim();
            existingQuestion.QuestionType = updatedQuestion.QuestionType;
            existingQuestion.Options = updatedQuestion.Options;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.BehavioralQuestions.Any(q => q.Id == id))
                    return NotFound(new { message = "Question no longer exists." });
                throw;
            }

            return Ok(new { message = "Question updated successfully." });
        }

        // DELETE: api/admin/behavioral-quiz/question/{id}
        [HttpDelete("question/{id}")]
        public async Task<IActionResult> DeleteQuestion(int id)
        {
            var question = await _context.BehavioralQuestions.FindAsync(id);
            if (question == null)
                return NotFound(new { message = "Question not found." });

            _context.BehavioralQuestions.Remove(question);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Question removed successfully." });
        }

        [HttpGet("global-users")]
        public async Task<IActionResult> GetGlobalUsers()
        {
<<<<<<< HEAD
            var users = await _context.BehavioralQuizResponses
                .Include(r => r.User)
                .Where(r => r.User != null)
                .Select(r => r.User)
                .Distinct()
                .Select(u => new { u.Id, u.Name, u.Email })
                .ToListAsync();

=======
            var responses = await _context.BehavioralQuizResponses
                .Include(r => r.User)
                .ToListAsync();

            var users = responses
                .Select(r => new {
                    Id = r.UserId,
                    Name = r.User != null && !string.IsNullOrWhiteSpace(r.User.Name) ? r.User.Name : $"Candidate #{r.UserId}",
                    Email = r.User != null && !string.IsNullOrWhiteSpace(r.User.Email) ? r.User.Email : $"candidate{r.UserId}@system.local"
                })
                .GroupBy(u => u.Id)
                .Select(g => g.First())
                .ToList();

>>>>>>> master
            return Ok(users);
        }


        [HttpGet("global-history")]
        public async Task<IActionResult> GetGlobalHistory()
        {
<<<<<<< HEAD
            var inProgressSessions = await _context.BehavioralQuizResponses
                .Include(r => r.BehavioralQuiz)
                .Where(r => r.Status == "InProgress")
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

=======
>>>>>>> master
            var globalHistory = await _context.BehavioralQuizResponses
                .Include(r => r.BehavioralQuiz)
                .Include(r => r.User)
                .OrderByDescending(r => r.SubmittedAt ?? r.StartedAt)
                .Select(r => new {
                    r.Id,
                    r.BehavioralQuizId,
<<<<<<< HEAD
                    QuizTitle = r.BehavioralQuiz.Title,
                    StudentName = r.User.Name ?? r.User.Email,
=======
                    QuizTitle = r.BehavioralQuiz != null ? r.BehavioralQuiz.Title : "Behavioral Quiz",
                    StudentName = r.User != null && !string.IsNullOrWhiteSpace(r.User.Name) ? r.User.Name : (r.User != null && !string.IsNullOrWhiteSpace(r.User.Email) ? r.User.Email : $"Candidate #{r.UserId}"),
>>>>>>> master
                    r.StartedAt,
                    r.SubmittedAt,
                    r.Status
                })
                .ToListAsync();

            return Ok(globalHistory);
        }

    }
}