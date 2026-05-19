package com.quickcart.service;

import com.quickcart.model.Order;
import com.quickcart.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.text.NumberFormat;
import java.util.Locale;

@Service
public class EmailService {
    
    @Autowired(required = false)  // Make it optional
    private JavaMailSender mailSender;
    
    private final String fromEmail = "noreply@quickcart.com";
    private final boolean emailEnabled = false; // Set to false to disable emails
    
    public void sendWelcomeEmail(User user) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("📧 [TEST MODE] Welcome email to: " + user.getEmail());
            return;
        }
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(user.getEmail());
            message.setSubject("🎉 Welcome to QuickCart!");
            
            String emailBody = String.format("""
                Dear %s,
                
                Welcome to QuickCart! We're thrilled to have you on board.
                
                Your account has been successfully created with email: %s
                
                Start shopping now and enjoy:
                ✅ Thousands of products
                ✅ Secure payments
                ✅ Fast delivery
                ✅ Easy returns
                
                Click here to start shopping: http://localhost:8080/products.html
                
                Happy Shopping!
                - QuickCart Team
                """, user.getName(), user.getEmail());
            
            message.setText(emailBody);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send welcome email: " + e.getMessage());
        }
    }
    
    public void sendOrderConfirmationEmail(Order order, String userEmail) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("📧 [TEST MODE] Order confirmation email to: " + userEmail);
            return;
        }
        
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(userEmail);
            helper.setSubject(String.format("✅ Order Confirmed #%d - QuickCart", order.getId()));
            
            NumberFormat currency = NumberFormat.getCurrencyInstance(new Locale("en", "US"));
            
            String htmlContent = String.format("""
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #2a5298; color: white; padding: 20px; text-align: center; border-radius: 10px; }
                        .order-details { background: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 10px; }
                        .order-items { width: 100%%; border-collapse: collapse; margin: 20px 0; }
                        .order-items th { background: #2a5298; color: white; padding: 10px; text-align: left; }
                        .order-items td { padding: 10px; border-bottom: 1px solid #ddd; }
                        .total-row { font-weight: bold; background: #e9ecef; }
                        .footer { text-align: center; margin-top: 30px; color: #666; }
                        .button { background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🛒 QuickCart</h1>
                            <h2>Order Confirmation</h2>
                        </div>
                        
                        <div class="order-details">
                            <h3>Thank you for your order!</h3>
                            <p><strong>Order Number:</strong> #%d</p>
                            <p><strong>Order Date:</strong> %s</p>
                            <p><strong>Payment Method:</strong> %s</p>
                        </div>
                        
                        <h3>Order Items</h3>
                        <table class="order-items">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                """, order.getId(), order.getOrderDate().toString(), 
                     order.getPaymentMethod().equals("cash") ? "Cash on Delivery" : "Card Payment");
            
            for (var item : order.getItems()) {
                htmlContent += String.format("""
                    <tr>
                        <td>%s</td>
                        <td>%d</td>
                        <td>%s</td>
                        <td>%s</td>
                    </tr>
                    """, item.getProductName(), item.getQuantity(),
                         currency.format(item.getPrice()), currency.format(item.getSubtotal()));
            }
            
            htmlContent += String.format("""
                            </tbody>
                            <tfoot>
                                <tr class="total-row">
                                    <td colspan="3" style="text-align: right;">Subtotal:</td>
                                    <td>%s</td>
                                </tr>
                                <tr>
                                    <td colspan="3" style="text-align: right;">Shipping:</td>
                                    <td>%s</td>
                                </tr>
                                <tr>
                                    <td colspan="3" style="text-align: right;">Tax:</td>
                                    <td>%s</td>
                                </tr>
                                <tr class="total-row">
                                    <td colspan="3" style="text-align: right;">Total:</td>
                                    <td>%s</td>
                                </tr>
                            </tfoot>
                        </table>
                        
                        <h3>Shipping Address</h3>
                        <p>
                            %s<br>
                            %s<br>
                            %s, %s %s<br>
                            Phone: %s
                        </p>
                        
                        <div style="text-align: center;">
                            <a href="http://localhost:8080/order-history.html" class="button">Track Your Order</a>
                        </div>
                        
                        <div class="footer">
                            <p>Need help? Contact us at support@quickcart.com</p>
                            <p>© 2026 QuickCart. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
                """,
                currency.format(order.getSubtotal()),
                currency.format(order.getShipping()),
                currency.format(order.getTax()),
                currency.format(order.getTotal()),
                order.getShippingAddress().getFullName(),
                order.getShippingAddress().getAddress(),
                order.getShippingAddress().getCity(),
                order.getShippingAddress().getState(),
                order.getShippingAddress().getZipCode(),
                order.getShippingAddress().getPhone()
            );
            
            helper.setText(htmlContent, true);
            mailSender.send(message);
            
        } catch (Exception e) {
            System.err.println("Failed to send order confirmation email: " + e.getMessage());
        }
    }
    
    public void sendOrderStatusUpdateEmail(Order order, String userEmail) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("📧 [TEST MODE] Status update email to: " + userEmail);
            return;
        }
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(userEmail);
            message.setSubject(String.format("📦 Order #%d Status Update - QuickCart", order.getId()));
            
            String statusMessage = getStatusMessage(order.getStatus());
            
            String emailBody = String.format("""
                Dear Customer,
                
                Your order #%d status has been updated to: %s
                
                %s
                
                You can track your order here: http://localhost:8080/order-history.html
                
                Thank you for shopping with QuickCart!
                
                - QuickCart Team
                """, order.getId(), order.getStatus(), statusMessage);
            
            message.setText(emailBody);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send status update email: " + e.getMessage());
        }
    }
    
    public void sendPasswordResetEmail(String email, String resetToken) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("📧 [TEST MODE] Password reset email to: " + email);
            return;
        }
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("🔐 Password Reset Request - QuickCart");
            
            String resetLink = "http://localhost:8080/reset-password.html?token=" + resetToken;
            
            String emailBody = String.format("""
                Hello,
                
                We received a request to reset your password for your QuickCart account.
                
                Click the link below to reset your password:
                %s
                
                This link will expire in 1 hour.
                
                If you didn't request this, please ignore this email.
                
                - QuickCart Team
                """, resetLink);
            
            message.setText(emailBody);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send password reset email: " + e.getMessage());
        }
    }
    
    private String getStatusMessage(String status) {
        switch (status) {
            case "PROCESSING":
                return "Your order is being processed and will be shipped soon.";
            case "SHIPPED":
                return "Your order has been shipped and is on its way to you!";
            case "DELIVERED":
                return "Your order has been delivered. Thank you for shopping with us!";
            case "CANCELLED":
                return "Your order has been cancelled as requested.";
            default:
                return "";
        }
    }
}