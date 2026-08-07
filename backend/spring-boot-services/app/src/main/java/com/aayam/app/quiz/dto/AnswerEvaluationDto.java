package com.aayam.app.quiz.dto;

<<<<<<< HEAD
import com.fasterxml.jackson.annotation.JsonProperty;
=======
>>>>>>> master
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnswerEvaluationDto {
    private Integer questionId;
    private String questionText;
    private String submittedAnswer;
    private String correctAnswer;
<<<<<<< HEAD

    // Jackson has a JavaBean quirk: for a boolean field named "isCorrect",
    // it strips the "is" prefix when generating JSON, sending the key as
    // "correct" instead of "isCorrect". The frontend checks for "isCorrect"
    // specifically, so it was always undefined (-> always falsy -> always
    // rendered as red/incorrect), even when the backend scored it right.
    // @JsonProperty forces the exact key name so the two sides actually match.
    @JsonProperty("isCorrect")
=======
>>>>>>> master
    private boolean isCorrect; // Frontend uses this: true -> GREEN, false -> RED
}
