package com.mpj.chat.dto;

import com.mpj.chat.model.ChatMessage;

import java.time.Instant;

public record ChatMessageResponse(
        Long id,
        String room,
        String senderUsername,
        String senderDisplayName,
        String content,
        Instant sentAt
) {
    public static ChatMessageResponse from(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getRoom(),
                message.getSenderUsername(),
                message.getSenderDisplayName(),
                message.getContent(),
                message.getSentAt()
        );
    }
}
