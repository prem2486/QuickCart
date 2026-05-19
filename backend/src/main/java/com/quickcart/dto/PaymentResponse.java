package com.quickcart.dto;

public class PaymentResponse {
    private String paymentIntentId;
    private String clientSecret;
    private String status;
    private String message;
    
    public PaymentResponse(String status, String message) {
        this.status = status;
        this.message = message;
    }
    
    public PaymentResponse(String paymentIntentId, String clientSecret, String status) {
        this.paymentIntentId = paymentIntentId;
        this.clientSecret = clientSecret;
        this.status = status;
    }
    
    // Getters and Setters
    public String getPaymentIntentId() { return paymentIntentId; }
    public void setPaymentIntentId(String paymentIntentId) { this.paymentIntentId = paymentIntentId; }
    
    public String getClientSecret() { return clientSecret; }
    public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}