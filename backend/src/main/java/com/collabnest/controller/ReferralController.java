package com.collabnest.controller;

import com.collabnest.dto.ReferralDTO;
import com.collabnest.service.ReferralService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/referrals")
public class ReferralController {
    @Autowired
    private ReferralService referralService;

    
    @PostMapping("/alumni/{alumniId}")
    public ResponseEntity<ReferralDTO> addReferral(@PathVariable Integer alumniId, @RequestBody ReferralDTO dto) {
        return ResponseEntity.ok(referralService.addReferral(alumniId, dto));
    }

    
    @PutMapping("/{referralId}/alumni/{alumniId}")
    public ResponseEntity<ReferralDTO> updateReferral(@PathVariable Integer referralId, @PathVariable Integer alumniId, @RequestBody ReferralDTO dto) {
        return ResponseEntity.ok(referralService.updateReferral(referralId, alumniId, dto));
    }

   
    @DeleteMapping("/{referralId}/alumni/{alumniId}")
    public ResponseEntity<?> deleteReferral(@PathVariable Integer referralId, @PathVariable Integer alumniId) {
        referralService.deleteReferral(referralId, alumniId);
        return ResponseEntity.ok().build();
    }

    
    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<List<ReferralDTO>> getReferralsByAlumni(@PathVariable Integer alumniId) {
        return ResponseEntity.ok(referralService.getReferralsByAlumni(alumniId));
    }

   
    @GetMapping("/active-with-status/{studentId}")
    public ResponseEntity<List<ReferralDTO>> getAllActiveReferralsWithStatus(@PathVariable Integer studentId) {
        return ResponseEntity.ok(referralService.getAllActiveReferralsWithApplicationStatus(studentId));
    }

    
    @PostMapping("/{referralId}/apply/{studentId}")
    public ResponseEntity<?> applyForReferral(@PathVariable Integer referralId, @PathVariable Integer studentId) {
        referralService.applyForReferral(referralId, studentId);
        return ResponseEntity.ok().build();
    }

    
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<ReferralDTO>> getReferralsForStudent(@PathVariable Integer studentId) {
        return ResponseEntity.ok(referralService.getReferralsForStudent(studentId));
    }
}
