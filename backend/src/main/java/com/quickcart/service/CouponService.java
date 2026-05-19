package com.quickcart.service;

import com.quickcart.model.Coupon;
import com.quickcart.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CouponService {
    
    @Autowired
    private CouponRepository couponRepository;
    
    public Coupon createCoupon(Coupon coupon) {
        if (couponRepository.existsByCode(coupon.getCode())) {
            throw new RuntimeException("Coupon code already exists");
        }
        coupon.setUsedCount(0);
        return couponRepository.save(coupon);
    }
    
    public Coupon updateCoupon(Long id, Coupon couponDetails) {
        Coupon coupon = couponRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Coupon not found"));
        
        coupon.setDescription(couponDetails.getDescription());
        coupon.setDiscountType(couponDetails.getDiscountType());
        coupon.setDiscountValue(couponDetails.getDiscountValue());
        coupon.setMinPurchase(couponDetails.getMinPurchase());
        coupon.setValidFrom(couponDetails.getValidFrom());
        coupon.setValidTo(couponDetails.getValidTo());
        coupon.setUsageLimit(couponDetails.getUsageLimit());
        coupon.setActive(couponDetails.getActive());
        
        return couponRepository.save(coupon);
    }
    
    public void deleteCoupon(Long id) {
        couponRepository.deleteById(id);
    }
    
    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }
    
    public List<Coupon> getActiveCoupons() {
        return couponRepository.findActiveCoupons();
    }
    
    public Coupon getCouponByCode(String code) {
        return couponRepository.findByCode(code)
            .orElseThrow(() -> new RuntimeException("Invalid coupon code"));
    }
    
    public Map<String, Object> validateAndApplyCoupon(String code, Double cartTotal) {
        Map<String, Object> result = new HashMap<>();
        
        Coupon coupon = couponRepository.findByCode(code)
            .orElse(null);
        
        if (coupon == null) {
            result.put("valid", false);
            result.put("message", "Invalid coupon code");
            return result;
        }
        
        // Check if coupon is active
        if (!coupon.getActive()) {
            result.put("valid", false);
            result.put("message", "This coupon is no longer active");
            return result;
        }
        
        // Check validity dates
        LocalDate now = LocalDate.now();
        if (now.isBefore(coupon.getValidFrom()) || now.isAfter(coupon.getValidTo())) {
            result.put("valid", false);
            result.put("message", "This coupon has expired");
            return result;
        }
        
        // Check usage limit
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            result.put("valid", false);
            result.put("message", "This coupon has reached its usage limit");
            return result;
        }
        
        // Check minimum purchase
        if (cartTotal < coupon.getMinPurchase()) {
            result.put("valid", false);
            result.put("message", "Minimum purchase of $" + coupon.getMinPurchase() + " required");
            return result;
        }
        
        // Calculate discount
        double discount = 0;
        if (coupon.getDiscountType() == Coupon.DiscountType.PERCENTAGE) {
            discount = cartTotal * (coupon.getDiscountValue() / 100);
        } else {
            discount = coupon.getDiscountValue();
        }
        
        // Increment used count
        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);
        
        result.put("valid", true);
        result.put("discount", discount);
        result.put("finalTotal", cartTotal - discount);
        result.put("couponCode", coupon.getCode());
        result.put("message", "Coupon applied successfully!");
        
        return result;
    }
}