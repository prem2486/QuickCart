package com.quickcart.service;

import com.quickcart.model.Review;
import com.quickcart.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReviewService {
    
    @Autowired
    private ReviewRepository reviewRepository;
    
    public Review addReview(Review review) {
        if (reviewRepository.existsByProductIdAndUserEmail(review.getProductId(), review.getUserEmail())) {
            throw new RuntimeException("You have already reviewed this product");
        }
        return reviewRepository.save(review);
    }
    
    public Review updateReview(Long id, Review reviewDetails) {
        Review review = reviewRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        
        review.setRating(reviewDetails.getRating());
        review.setComment(reviewDetails.getComment());
        
        return reviewRepository.save(review);
    }
    
    public void deleteReview(Long id) {
        reviewRepository.deleteById(id);
    }
    
    public List<Review> getProductReviews(Long productId) {
        return reviewRepository.findByProductId(productId);
    }
    
    public List<Review> getUserReviews(String userEmail) {
        return reviewRepository.findByUserEmail(userEmail);
    }
    
    public Map<String, Object> getProductRatingSummary(Long productId) {
        Map<String, Object> summary = new HashMap<>();
        Double avgRating = reviewRepository.getAverageRatingByProductId(productId);
        Long reviewCount = reviewRepository.getReviewCountByProductId(productId);
        
        summary.put("averageRating", avgRating != null ? avgRating : 0.0);
        summary.put("reviewCount", reviewCount != null ? reviewCount : 0);
        
        return summary;
    }
}