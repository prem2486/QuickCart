package com.quickcart.service;

import com.quickcart.model.Product;
import com.quickcart.model.Wishlist;
import com.quickcart.repository.ProductRepository;
import com.quickcart.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class WishlistService {
    
    @Autowired
    private WishlistRepository wishlistRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    public Wishlist addToWishlist(String userEmail, Long productId) {
        if (wishlistRepository.existsByUserEmailAndProductId(userEmail, productId)) {
            throw new RuntimeException("Product already in wishlist");
        }
        
        Wishlist wishlist = new Wishlist(userEmail, productId);
        return wishlistRepository.save(wishlist);
    }
    
    public void removeFromWishlist(String userEmail, Long productId) {
        wishlistRepository.deleteByUserEmailAndProductId(userEmail, productId);
    }
    
    public List<Product> getUserWishlist(String userEmail) {
        List<Wishlist> wishlistItems = wishlistRepository.findByUserEmail(userEmail);
        return wishlistItems.stream()
            .map(item -> productRepository.findById(item.getProductId()).orElse(null))
            .filter(product -> product != null)
            .collect(Collectors.toList());
    }
    
    public boolean isInWishlist(String userEmail, Long productId) {
        return wishlistRepository.existsByUserEmailAndProductId(userEmail, productId);
    }
}