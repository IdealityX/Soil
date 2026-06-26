package com.wwl.ai.controller;

import com.wwl.ai.MesageData.messageVO;
import com.wwl.ai.reponse.InMemoryHistory;
import lombok.Data;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.messages.Message;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ai/history")
@Data
public class HitstoryController {

    private final InMemoryHistory inMemoryHistoryn;
    private final ChatMemory chatMemory;

    @GetMapping("/{type}")
    public List<String> getHistory(@PathVariable("type") String type) {
        return inMemoryHistoryn.getHistory(type);
    }

    @GetMapping("/{type}/{messageid}")
    public List<messageVO> getHistory(@PathVariable("type") String type, @PathVariable("messageid") String messageid) {
        List<Message> messages = chatMemory.get(messageid);

        if(messages.isEmpty()) {
            return List.of();
        }
        return messages.stream().map(messageVO::new).toList();
    }
}
