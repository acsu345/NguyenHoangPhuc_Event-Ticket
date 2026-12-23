package com.bbticket.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;

@Component
public class QrCodeGeneratorUtil {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter ORDER_DATE_FMT = DateTimeFormatter.BASIC_ISO_DATE;

    public String generateOrderCode() {
        int suffix = 1000 + RANDOM.nextInt(9000);
        return "1Z-ORD-" + LocalDate.now().format(ORDER_DATE_FMT) + "-" + suffix;
    }

    public String generateTicketCode(String tierName) {
        int num = 1000 + RANDOM.nextInt(9000);
        String upper = tierName == null ? "" : tierName.toUpperCase(Locale.ROOT);
        String tag = upper.contains("VIP") ? "VIP" : upper.contains("EARLY") ? "EB" : "STD";
        return "1Z-" + num + "-" + tag + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase(Locale.ROOT);
    }

    public String generateUniqueQrToken() {
        return "qr-1z-" + UUID.randomUUID();
    }
}
