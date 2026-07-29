using System;

namespace AayamApi.Models
{
    public class BehavioralQuizResponse
    {
        public int Id { get; set; }
        public int BehavioralQuizId { get; set; }
        public int UserId { get; set; } // Links directly to your student user

        // --- Timing & Security Controls ---
        public DateTime StartedAt { get; set; } = DateTime.UtcNow; // Set on server instantly at quiz start
        public DateTime? SubmittedAt { get; set; } // Populated when they click submit

        // --- Data Blocks ---
        public string AnswersJson { get; set; } = string.Empty; // User selections: '{"q1": "Option A", "q2": "Option C"}'
        public string GeminiAnalysis { get; set; } = string.Empty; // AI feedback block from Gemini Studio
        public string Status { get; set; } = "InProgress"; // InProgress, Submitted, or Expired

        // Navigation properties
        public BehavioralQuiz? BehavioralQuiz { get; set; }
        public ApplicationUser? User { get; set; }
    }
}