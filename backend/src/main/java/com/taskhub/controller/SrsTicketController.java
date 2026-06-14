package com.taskhub.controller;

import com.taskhub.dto.SrsDtos.SrsImportRequest;
import com.taskhub.dto.SrsDtos.SrsImportResponse;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.SrsTicketService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/tickets")
public class SrsTicketController {

    private final SrsTicketService srsTickets;
    private final CurrentUser current;

    public SrsTicketController(SrsTicketService srsTickets, CurrentUser current) {
        this.srsTickets = srsTickets;
        this.current = current;
    }

    @PostMapping("/import-srs")
    public SrsImportResponse importSrs(@PathVariable Long projectId,
                                       @Valid @RequestBody SrsImportRequest req) {
        return srsTickets.importFromSrs(current.get(), projectId, req);
    }
}
