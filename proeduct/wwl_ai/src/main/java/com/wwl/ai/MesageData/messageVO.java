package com.wwl.ai.MesageData;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.ai.chat.messages.Message;

@NoArgsConstructor
@Data
public class messageVO {
    private String role;
    private String content;


    /**
     *
     * @param message
     */
    public messageVO(Message message) {
        switch (message.getMessageType()) {
            case USER-> this.role = "user";
            case ASSISTANT-> this.role = "assistant";
            default-> this.role = "";
        }
        this.content = message.getText();
    }
}
