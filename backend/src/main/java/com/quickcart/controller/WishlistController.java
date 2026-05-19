package com.quickcart.controller;

import com.quickcart.model.Product;
import com.quickcart.model.Wishlist;
import com.quickcart.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/wishlist")
public class WishlistController {
    
    @Autowired
    private WishlistService wishlistService;
    
    @PostMapping("/add")
    public ResponseEntity<?> addToWishlist(@RequestParam String userEmail, @RequestParam Long productId) {
        try {
            Wishlist wishlist = wishlistService.addToWishlist(userEmail, productId);
            return ResponseEntity.ok(wishlist);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @DeleteMapping("/remove")
    public ResponseEntity<?> removeFromWishlist(@RequestParam String userEmail, @RequestParam Long productId) {
        try {
            wishlistService.removeFromWishlist(userEmail, productId);
            return ResponseEntity.ok("Removed from wishlist");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/{userEmail}")
    public List<Product> getUserWishlist(@PathVariable String userEmail) {
        return wishlistService.getUserWishlist(userEmail);
    }
    
    @GetMapping("/check")
    public boolean isInWishlist(@RequestParam String userEmail, @RequestParam Long productId) {
        return wishlistService.isInWishlist(userEmail, productId);
    }
}