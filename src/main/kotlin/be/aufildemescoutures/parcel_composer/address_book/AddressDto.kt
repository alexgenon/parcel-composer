package be.aufildemescoutures.parcel_composer.address_book

import kotlinx.serialization.Serializable
import org.eclipse.microprofile.openapi.annotations.media.Schema
import kotlin.time.Instant
import kotlin.time.toKotlinInstant

/**
 * The API contract for an address, kept separate from the [Address] JPA entity so that persistence details
 * (database id, owning address book, ...) never leak into the API, and the database model can change
 * without silently changing the API.
 *
 * The OpenAPI spec is generated from this class (see src/main/openapi/openapi.yaml) and the frontend types
 * are generated from that spec: change this class, then regenerate both (see CLAUDE.md).
 */
@Serializable
@Schema(name = "Address")
data class AddressDto(
    val businessId: String,
    val originalString: String,
    val firstName: String,
    val lastName: String,
    val street: String,
    /** Can contain letters (e.g. "12b"), hence a string. */
    val streetNb: String,
    val postboxLetter: String,
    val city: String,
    /** Belgian postcodes are 4 digits. */
    val postcode: Int,
    val email: String? = null,
    /** Set by the backend when the address is created; ignored on input. */
    @field:Schema(readOnly = true)
    val creationTimestamp: Instant? = null,
)

@Serializable
@Schema(name = "LoadingResult")
data class LoadingResultDto(val addressesAdded: Set<AddressDto>, val errors: List<String>)

fun Address.toDto() = AddressDto(
    businessId = businessId,
    originalString = originalString,
    firstName = firstName,
    lastName = lastName,
    street = street,
    streetNb = streetNb,
    postboxLetter = postboxLetter,
    city = city,
    postcode = postcode,
    email = email,
    creationTimestamp = creationTimestamp?.toKotlinInstant(),
)

/** creationTimestamp is deliberately not copied: the database sets it on insert. */
fun AddressDto.toEntity() = Address(
    businessId = businessId,
    originalString = originalString,
    firstName = firstName,
    lastName = lastName,
    street = street,
    streetNb = streetNb,
    postboxLetter = postboxLetter,
    city = city,
    postcode = postcode,
    email = email,
)
