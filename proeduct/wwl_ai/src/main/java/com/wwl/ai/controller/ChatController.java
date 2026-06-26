package com.wwl.ai.controller;

import com.wwl.ai.reponse.InMemoryHistory;
import lombok.Data;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;


@RestController
@RequestMapping("/ai")
@Data
public class ChatController {

    private final ChatClient chatClient;
    private final InMemoryHistory inMemoryHistory;

    @RequestMapping(value = "/chat",produces ="text/html; charset=utf-8")
    public Flux<String> rest(String prompt,String messageid){
        inMemoryHistory.save("chat", messageid);

        return chatClient.prompt()
                .user(prompt)
                .advisors(p->p.param(ChatMemory.CONVERSATION_ID, messageid))
                .stream()
                .content();
    }

}
