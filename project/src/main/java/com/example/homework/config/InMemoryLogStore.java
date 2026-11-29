package com.example.homework.config;

import com.example.homework.handler.SystemLogEntry;
import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.AppenderBase;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

/**
 * A Logback appender that keeps the most recent log events in a bounded in-memory
 * ring buffer so administrators can inspect recent system activity via the API.
 *
 * <p>It is registered programmatically in {@link #afterPropertiesSet()} rather than in
 * logback.xml so that every runtime (including tests) captures events consistently.
 */
@Component
public class InMemoryLogStore {

    private static final int MAX_ENTRIES = 500;

    private final Deque<SystemLogEntry> entries = new ArrayDeque<>();
    private final AtomicReference<CaptureAppender> appender = new AtomicReference<>();

    /** Most recent events first, limited to {@code limit} entries (1..500). */
    public List<SystemLogEntry> recent(int limit) {
        int capped = Math.max(1, Math.min(limit, MAX_ENTRIES));
        synchronized (entries) {
            return entries.stream().limit(capped).toList();
        }
    }

    private void record(ILoggingEvent event) {
        if (event.getLevel().isGreaterOrEqual(Level.INFO)) {
            SystemLogEntry entry = new SystemLogEntry(
                    Instant.ofEpochMilli(event.getTimeStamp()),
                    event.getLevel().toString(),
                    abbreviate(event.getLoggerName()),
                    event.getFormattedMessage());
            synchronized (entries) {
                entries.addFirst(entry);
                while (entries.size() > MAX_ENTRIES) {
                    entries.removeLast();
                }
            }
        }
    }

    private static String abbreviate(String logger) {
        if (logger == null) {
            return "";
        }
        int dot = logger.lastIndexOf('.');
        return dot >= 0 ? logger.substring(dot + 1) : logger;
    }

    @jakarta.annotation.PostConstruct
    public void start() {
        ch.qos.logback.classic.Logger root =
                (ch.qos.logback.classic.Logger) org.slf4j.LoggerFactory.getLogger(
                        org.slf4j.Logger.ROOT_LOGGER_NAME);
        CaptureAppender capture = new CaptureAppender();
        capture.setContext(root.getLoggerContext());
        capture.start();
        root.addAppender(capture);
        appender.set(capture);
    }

    @jakarta.annotation.PreDestroy
    public void stop() {
        CaptureAppender capture = appender.getAndSet(null);
        if (capture != null) {
            ch.qos.logback.classic.Logger root =
                    (ch.qos.logback.classic.Logger) org.slf4j.LoggerFactory.getLogger(
                            org.slf4j.Logger.ROOT_LOGGER_NAME);
            root.detachAppender(capture);
            capture.stop();
        }
    }

    private final class CaptureAppender extends AppenderBase<ILoggingEvent> {
        @Override
        protected void append(ILoggingEvent event) {
            record(event);
        }
    }
}
