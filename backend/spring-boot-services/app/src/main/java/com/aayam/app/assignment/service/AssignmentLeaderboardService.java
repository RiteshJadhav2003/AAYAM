package com.aayam.app.assignment.service;

import com.aayam.app.assignment.dto.LeaderboardItemResponse;
import com.aayam.app.assignment.entity.AssignmentEvaluation;
import com.aayam.app.assignment.repository.AssignmentEvaluationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentLeaderboardService {

    private final AssignmentEvaluationRepository evaluationRepository;

    @Transactional(readOnly = true)
    public List<LeaderboardItemResponse> getLeaderboard() {
        List<AssignmentEvaluation> publishedEvaluations = evaluationRepository.findAllPublishedEvaluations();

        // Group by student ID
        Map<Integer, StudentScoreAggregator> map = new HashMap<>();

        for (AssignmentEvaluation eval : publishedEvaluations) {
            Integer studentId = eval.getSubmission().getStudentId();
            String studentName = eval.getSubmission().getStudentName();
            String studentEmail = eval.getSubmission().getStudentEmail();
            Double marks = eval.getFinalMarks() != null ? eval.getFinalMarks() : 0.0;
            Double maxMarks = eval.getSubmission().getAssignment().getMaxMarks();

            StudentScoreAggregator agg = map.computeIfAbsent(studentId, k -> new StudentScoreAggregator(studentId, studentName, studentEmail));
            agg.addEvaluation(marks, maxMarks);
        }

        List<StudentScoreAggregator> sorted = map.values().stream()
                .sorted(Comparator.comparingDouble(StudentScoreAggregator::getPercentage).reversed()
                        .thenComparingDouble(StudentScoreAggregator::getTotalMarks).reversed())
                .collect(Collectors.toList());

        List<LeaderboardItemResponse> result = new ArrayList<>();
        int rank = 1;
        for (StudentScoreAggregator agg : sorted) {
            result.add(LeaderboardItemResponse.builder()
                    .rank(rank++)
                    .studentId(agg.studentId)
                    .studentName(agg.studentName)
                    .studentEmail(agg.studentEmail)
                    .totalMarks(round(agg.totalMarks))
                    .totalMaxMarks(round(agg.totalMaxMarks))
                    .percentage(round(agg.getPercentage()))
                    .assignmentsEvaluated(agg.count)
                    .build());
        }

        return result;
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }

    private static class StudentScoreAggregator {
        final Integer studentId;
        final String studentName;
        final String studentEmail;
        double totalMarks = 0.0;
        double totalMaxMarks = 0.0;
        long count = 0;

        StudentScoreAggregator(Integer studentId, String studentName, String studentEmail) {
            this.studentId = studentId;
            this.studentName = studentName != null ? studentName : "Student #" + studentId;
            this.studentEmail = studentEmail != null ? studentEmail : "";
        }

        void addEvaluation(double marks, double maxMarks) {
            this.totalMarks += marks;
            this.totalMaxMarks += maxMarks;
            this.count++;
        }

        double getPercentage() {
            return totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100.0 : 0.0;
        }

        double getTotalMarks() {
            return totalMarks;
        }
    }
}
