package com.quickcart.controller;

import com.stripe.exception.StripeException;
import com.quickcart.dto.PaymentRequest;
import com.quickcart.dto.PaymentResponse;
import com.quickcart.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/payments")
public class PaymentController {
    
    @Autowired
    private PaymentService paymentService;
    
    @PostMapping("/create-intent")
    public ResponseEntity<?> createPaymentIntent(@RequestBody PaymentRequest request) {
        try {
            PaymentResponse response = paymentService.createPaymentIntent(request);
            return ResponseEntity.ok(response);
        } catch (StripeException e) {
            return ResponseEntity.badRequest().body(new PaymentResponse("ERROR", e.getMessage()));
        }
    }
    
    @PostMapping("/confirm/{paymentIntentId}")
    public ResponseEntity<?> confirmPayment(@PathVariable String paymentIntentId) {
        try {
            PaymentResponse response = paymentService.confirmPayment(paymentIntentId);
            return ResponseEntity.ok(response);
        } catch (StripeException e) {
            return ResponseEntity.badRequest().body(new PaymentResponse("ERROR", e.getMessage()));
        }
    }
    
    @PostMapping("/refund/{paymentIntentId}")
    public ResponseEntity<?> refundPayment(@PathVariable String paymentIntentId, 
                                          @RequestParam(required = false) Long amount) {
        try {
            PaymentResponse response = paymentService.refundPayment(paymentIntentId, amount);
            return ResponseEntity.ok(response);
        } catch (StripeException e) {
            return ResponseEntity.badRequest().body(new PaymentResponse("ERROR", e.getMessage()));
        }
    }
}