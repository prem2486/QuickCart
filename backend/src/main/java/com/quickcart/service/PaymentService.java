package com.quickcart.service;

import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Refund;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.RefundCreateParams;
import com.quickcart.dto.PaymentRequest;
import com.quickcart.dto.PaymentResponse;
import com.quickcart.model.Order;
import com.quickcart.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class PaymentService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private EmailService emailService;
    
    public PaymentResponse createPaymentIntent(PaymentRequest request) throws StripeException {
        // Create metadata
        Map<String, String> metadata = new HashMap<>();
        metadata.put("orderId", request.getOrderId().toString());
        
        // Build payment intent with metadata
        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
            .setAmount(request.getAmount())
            .setCurrency(request.getCurrency() != null ? request.getCurrency() : "usd")
            .addPaymentMethodType("card")
            .putAllMetadata(metadata)
            .build();
        
        PaymentIntent paymentIntent = PaymentIntent.create(params);
        
        return new PaymentResponse(
            paymentIntent.getId(),
            paymentIntent.getClientSecret(),
            paymentIntent.getStatus()
        );
    }
    
    public PaymentResponse confirmPayment(String paymentIntentId) throws StripeException {
        PaymentIntent paymentIntent = PaymentIntent.retrieve(paymentIntentId);
        
        if ("succeeded".equals(paymentIntent.getStatus())) {
            String orderId = paymentIntent.getMetadata().get("orderId");
            if (orderId != null) {
                Order order = orderRepository.findById(Long.parseLong(orderId)).orElse(null);
                if (order != null) {
                    order.setStatus("PAID");
                    orderRepository.save(order);
                    
                    // Send confirmation email
                    emailService.sendOrderConfirmationEmail(order, order.getUserId());
                }
            }
        }
        
        return new PaymentResponse(
            paymentIntent.getId(),
            paymentIntent.getClientSecret(),
            paymentIntent.getStatus()
        );
    }
    
    public PaymentResponse refundPayment(String paymentIntentId, Long amount) throws StripeException {
        RefundCreateParams params = RefundCreateParams.builder()
            .setPaymentIntent(paymentIntentId)
            .setAmount(amount)
            .build();
        
        Refund refund = Refund.create(params);
        
        return new PaymentResponse("SUCCESS", "Refund processed successfully");
    }
}