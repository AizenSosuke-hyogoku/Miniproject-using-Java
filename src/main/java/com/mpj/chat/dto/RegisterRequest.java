package com.mpj.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Pattern(regexp = "^[a-zA-Z0-9_]{3,40}$", message = "Username must be 3-40 letters, numbers, or underscores")
        String username,
        @NotBlank @Size(max = 80)
        String displayName,
        @NotBlank @Size(min = 6, max = 100)
        String password
) {
}
