package com.example.homework.config;

import com.example.homework.client.DownstreamEndpoint;
import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentNotifier;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.DownstreamRejected;
import com.example.homework.domain.DownstreamUnavailable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class DownstreamAssignmentNotifier implements AssignmentNotifier {
    private static final Logger log = LoggerFactory.getLogger(DownstreamAssignmentNotifier.class);

    private final DownstreamEndpoint downstream;

    public DownstreamAssignmentNotifier(DownstreamEndpoint downstream) {
        this.downstream = downstream;
    }

    @Override
    public void statusChanged(AssignmentId id, AssignmentStatus newStatus) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            if (!TransactionSynchronizationManager.isSynchronizationActive()) {
                log.error("Skipping downstream notification for assignmentId={} status={} "
                                + "because transaction synchronization is inactive",
                        id.value(), newStatus);
                return;
            }
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    sendNotification(id, newStatus);
                }
            });
            return;
        }
        sendNotification(id, newStatus);
    }

    private void sendNotification(AssignmentId id, AssignmentStatus status) {
        try {
            downstream.notifyStatusChanged(id, status);
            log.info("Downstream notification sent for assignmentId={} status={}", id.value(), status);
        } catch (DownstreamUnavailable | DownstreamRejected ex) {
            log.warn("Downstream notification failed: {}", ex.getMessage());
        }
    }
}
