package com.luv2code.spring_boot_library.utils;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

public class ExtractJWT {

    public static String payLoadJWTExtraction(String token, String extraction) {
        token = token.replace("Bearer ", "");

        String[] chunks = token.split("\\.");

        Base64.Decoder decoder = Base64.getUrlDecoder();
        String payload = new String(decoder.decode(chunks[1]));

        String[] entries = payload.split(",");

        for (String entry : entries) {
            if (entry.contains(extraction)) {
                int startindex = entry.indexOf(extraction) + extraction.length() + 1;

                String value = entry.substring(startindex);

                if (value.endsWith("}")) {
                    value = value.substring(0, value.length() - 1);
                }
                if (value.endsWith("\"")) {
                    value = value.substring(0, value.length() - 1);
                }
                if (value.startsWith("\"")) {
                    value = value.substring(1);
                }

                return value;
            }
        }
        return null;
    }

}
