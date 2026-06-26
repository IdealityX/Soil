package com.wwl.ai.reponse;

import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Configuration
public class InMemoryHistory implements HistoryResponse {
    private final Map<String,List<String>> chatMemory= new HashMap<>();

    @Override
    public void save(String type, String messageid) {
        if(!chatMemory.containsKey(type)){ //入过当前类型没有添加就添加进去，并设置为空
            chatMemory.put(type,new ArrayList<>());
        }

        List<String> strings = chatMemory.get(type);//获取当前类型下面的所有的 id
        if(strings.contains(messageid)){
            return;//如果当前id已经添加过，直接return 避免重复添加
        }
        strings.add(messageid);//没有添加就直接添加
    }

    /**
     * 查询当前会话的id 集合
     * @param type 根据会话类型来查
     * @return 为空返回空，否者返回Strings
     */
    @Override
    public List<String> getHistory(String type) {
        List<String> strings = chatMemory.get(type);
        return strings==null?List.of():strings;
    }


}
