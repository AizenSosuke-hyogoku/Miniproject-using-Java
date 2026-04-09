package com.mpj.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatMessageRequest(
        @NotBlank @Size(max = 80)
        String room,
        @NotBlank @Size(max = 1000)
        String content
) {
}
