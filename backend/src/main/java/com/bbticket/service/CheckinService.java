package com.bbticket.service;

import com.bbticket.dto.request.CheckinVerifyRequest;
import com.bbticket.dto.response.CheckinResponse;

import java.util.List;

public interface CheckinService {

    CheckinResponse verifyCheckin(Long staffId, CheckinVerifyRequest request);

    List<CheckinResponse.CheckinLogItem> getEventCheckinLogs(Long eventId);
}
