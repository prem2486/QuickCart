package com.quickcart.service;

import com.quickcart.model.Product;
import com.quickcart.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import java.math.BigDecimal;

@Service
public class ProductService {
    
    @Autowired
    private ProductRepository productRepository;
    
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }
    
    public Product getProductById(Long id) {
        return productRepository.findById(id).orElse(null);
    }
    
    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }
    
    public List<Product> searchProducts(String keyword) {
        return productRepository.findByNameContainingIgnoreCase(keyword);
    }
    
    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }
    
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public List<Product> searchProducts(String query, String category, 
                                   Double minPrice, Double maxPrice, String sort) {
    List<Product> products = productRepository.findAll();
    
    // Apply filters
    if (query != null && !query.isEmpty()) {
        products = products.stream()
            .filter(p -> p.getName().toLowerCase().contains(query.toLowerCase()) ||
                         p.getDescription().toLowerCase().contains(query.toLowerCase()))
            .collect(Collectors.toList());
    }
    
    if (category != null && !category.isEmpty()) {
        products = products.stream()
            .filter(p -> p.getCategory().equalsIgnoreCase(category))
            .collect(Collectors.toList());
    }
    
    if (minPrice != null) {
    products = products.stream()
        .filter(p -> p.getPrice().compareTo(BigDecimal.valueOf(minPrice)) >= 0)
        .collect(Collectors.toList());
}

if (maxPrice != null) {
    products = products.stream()
        .filter(p -> p.getPrice().compareTo(BigDecimal.valueOf(maxPrice)) <= 0)
        .collect(Collectors.toList());
}
    
    // Apply sorting
    if (sort != null) {
        switch (sort) {
            case "price_asc":
                products.sort(Comparator.comparing(Product::getPrice));
                break;
            case "price_desc":
                products.sort(Comparator.comparing(Product::getPrice).reversed());
                break;
            case "name_asc":
                products.sort(Comparator.comparing(Product::getName));
                break;
            case "name_desc":
                products.sort(Comparator.comparing(Product::getName).reversed());
                break;
        }
    }
    
    return products;
}

public List<String> getAllCategories() {
    return productRepository.findAll().stream()
        .map(Product::getCategory)
        .distinct()
        .sorted()
        .collect(Collectors.toList());
}

public Map<String, Double> getPriceRange() {
    Double minPrice = productRepository.findAll().stream()
        .map(p -> p.getPrice().doubleValue())
        .min(Double::compare)
        .orElse(0.0);
    
    Double maxPrice = productRepository.findAll().stream()
        .map(p -> p.getPrice().doubleValue())
        .max(Double::compare)
        .orElse(1000.0);
    
    Map<String, Double> range = new HashMap<>();
    range.put("min", minPrice);
    range.put("max", maxPrice);
    return range;
}
}