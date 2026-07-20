using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace AayamApi.Models
{
    public class BehavioralQuestion
    {
        public int Id { get; set; }
        public int BehavioralQuizId { get; set; }

        [Required(ErrorMessage = "Question text is required.")]
        [StringLength(500, ErrorMessage = "Question text cannot exceed 500 characters.")]
        public string QuestionText { get; set; } = string.Empty;

        [Required(ErrorMessage = "Question type is required.")]
        public string QuestionType { get; set; } = "MultipleChoice";

        [Required(ErrorMessage = "Options array cannot be empty.")]
        public string Options { get; set; } = string.Empty; // JSON Stringified array

        [JsonIgnore]
        public BehavioralQuiz? BehavioralQuiz { get; set; }
    }
}