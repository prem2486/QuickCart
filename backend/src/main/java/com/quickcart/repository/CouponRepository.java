package com.quickcart.repository;

import com.quickcart.model.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {
    Optional<Coupon> findByCode(String code);
    
    List<Coupon> findByActiveTrueAndValidFromLessThanEqualAndValidToGreaterThanEqual(
        LocalDate now, LocalDate now2);
    
    @Query("SELECT c FROM Coupon c WHERE c.active = true AND c.validFrom <= CURRENT_DATE AND c.validTo >= CURRENT_DATE")
    List<Coupon> findActiveCoupons();
    
    boolean existsByCode(String code);
}