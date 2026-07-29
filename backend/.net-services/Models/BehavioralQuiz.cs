using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations; // Required for validations

namespace AayamApi.Models
{
    public class BehavioralQuiz
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Quiz title is required.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "Title must be between 3 and 100 characters.")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Description is required.")]
        [StringLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string Description { get; set; } = string.Empty;

        [Url(ErrorMessage = "Invalid image URL format.")]
        public string? ImageUrl { get; set; }

        [Range(1, 180, ErrorMessage = "Duration must be between 1 and 180 minutes.")]
        public int DurationInMinutes { get; set; }

        [Range(1, 100, ErrorMessage = "Total questions allowed must be between 1 and 100.")]
        public int TotalQuestionsAllowed { get; set; }

        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<BehavioralQuestion> Questions { get; set; } = new List<BehavioralQuestion>();
    }
}