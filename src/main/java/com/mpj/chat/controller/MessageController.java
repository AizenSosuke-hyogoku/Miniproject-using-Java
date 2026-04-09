package com.mpj.chat.controller;

import com.mpj.chat.dto.ChatMessageResponse;
import com.mpj.chat.repository.ChatMessageRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final ChatMessageRepository messages;

    public MessageController(ChatMessageRepository messages) {
        this.messages = messages;
    }

    @GetMapping
    public List<ChatMessageResponse> history(@RequestParam(defaultValue = "general") String room) {
        return messages.findTop50ByRoomOrderBySentAtAsc(room).stream()
                .map(ChatMessageResponse::from)
                .toList();
    }
}
