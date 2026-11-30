package com.example.homework.config;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertTrue;

class NoLocalhostInFrontendTest {

    private static final Path STATIC = Path.of("src/main/resources/static");
    private static final List<String> FORBIDDEN = List.of("localhost", "127.0.0.1");

    @Test
    void staticFilesUseRelativeApiPathsOnly() throws IOException {
        List<String> bad;
        try (Stream<Path> files = Files.walk(STATIC)) {
            bad = files.filter(Files::isRegularFile)
                    .filter(path -> path.toString().matches(".*\\.(js|html|css)$"))
                    .filter(NoLocalhostInFrontendTest::containsForbidden)
                    .map(Path::toString)
                    .toList();
        }
        assertTrue(bad.isEmpty(), "Absolute/localhost URL in: " + bad);
    }

    private static boolean containsForbidden(Path file) {
        try {
            String text = Files.readString(file);
            return FORBIDDEN.stream().anyMatch(text::contains);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
