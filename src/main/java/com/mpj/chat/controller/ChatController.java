package com.mpj.chat.controller;

import com.mpj.chat.dto.ChatMessageRequest;
import com.mpj.chat.dto.ChatMessageResponse;
import com.mpj.chat.model.AppUser;
import com.mpj.chat.model.ChatMessage;
import com.mpj.chat.repository.AppUserRepository;
import com.mpj.chat.repository.ChatMessageRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@Controller
public class ChatController {

    private final AppUserRepository users;
    private final ChatMessageRepository messages;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(AppUserRepository users, ChatMessageRepository messages, SimpMessagingTemplate messagingTemplate) {
        this.users = users;
        this.messages = messages;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat.send")
    public void send(@Valid ChatMessageRequest request, Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
        }

        AppUser user = users.findByUsernameIgnoreCase(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        ChatMessage saved = messages.save(new ChatMessage(
                normalizeRoom(request.room()),
                user.getUsername(),
                user.getDisplayName(),
                request.content().trim()
        ));

        messagingTemplate.convertAndSend("/topic/rooms/" + saved.getRoom(), ChatMessageResponse.from(saved));
    }

    private String normalizeRoom(String room) {
        return room.trim().toLowerCase().replaceAll("[^a-z0-9_-]", "-");
    }
}
