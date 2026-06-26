package com.wwl.ai.reponse;

import java.util.List;

public interface HistoryResponse {

    /**
     * 保存会话 id
     * @param type 会话类型
     * @param messageid 会话 id
     */
    void save(String type,String messageid);

    /**
     * 查询会话历史
     * @param type 根据会话类型来查
     * @return 返回会话集合
     */
    List<String>  getHistory(String type);
}
