package com.bbticket.exception;

public class DuplicateCheckinException extends RuntimeException {

    public DuplicateCheckinException(String message) {
        super(message);
    }
}
