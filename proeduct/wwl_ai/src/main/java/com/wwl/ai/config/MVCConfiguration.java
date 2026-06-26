package com.wwl.ai.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

@Configuration
public class MVCConfiguration implements WebMvcConfigurer{

    //跨域设置
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")//拦截所有请求
                .allowedOrigins("*")//哪些外部网站可以访问你的后端 API。
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")//所有请求方式
                .allowedHeaders("*");//所有请求头
    }

}
