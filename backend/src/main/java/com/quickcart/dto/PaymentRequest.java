package com.quickcart.dto;

import java.util.List;

public class PaymentRequest {
    private Long orderId;
    private Long amount;
    private String currency;
    private String paymentMethodId;
    private String customerEmail;
    private String customerName;
    private List<OrderItem> items;

    public static class OrderItem {
        private String name;
        private Long price;
        private Integer quantity;
        private String description;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public Long getPrice() { return price; }
        public void setPrice(Long price) { this.price = price; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    // Getters and Setters
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }

    public Long getAmount() { return amount; }
    public void setAmount(Long amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getPaymentMethodId() { return paymentMethodId; }
    public void setPaymentMethodId(String paymentMethodId) { this.paymentMethodId = paymentMethodId; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }
}