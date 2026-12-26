package be.aufildemescoutures

import com.atlassian.oai.validator.OpenApiInteractionValidator
import com.atlassian.oai.validator.report.LevelResolver
import com.atlassian.oai.validator.report.ValidationReport
import com.atlassian.oai.validator.restassured.OpenApiValidationFilter
import java.io.File

/** The committed API contract, shared by the contract tests. */
object OpenApiContract {
    val specFile = File("src/main/openapi/openapi.yaml")

    /**
     * RestAssured filter that fails a test when a real request or response does not match the committed spec.
     * This is what catches "the spec says one thing, the serializer does another".
     */
    val validator: OpenApiValidationFilter by lazy {
        OpenApiValidationFilter(
            OpenApiInteractionValidator.createForInlineApiSpecification(specFile.readText())
                .withLevelResolver(
                    LevelResolver.create()
                        // Auth is simulated with @TestSecurity: no real token travels with the request.
                        .withLevel("validation.request.security", ValidationReport.Level.IGNORE)
                        .build()
                )
                .build()
        )
    }
}
