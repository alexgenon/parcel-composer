package be.aufildemescoutures.parcel_composer.address_book

import be.aufildemescoutures.parcel_composer.user.UserId
import io.quarkus.security.Authenticated
import io.quarkus.security.identity.SecurityIdentity
import jakarta.enterprise.inject.Default
import jakarta.inject.Inject
import jakarta.ws.rs.Consumes
import jakarta.ws.rs.DELETE
import jakarta.ws.rs.GET
import jakarta.ws.rs.POST
import jakarta.ws.rs.Path
import jakarta.ws.rs.PathParam
import jakarta.ws.rs.Produces
import jakarta.ws.rs.core.MediaType
import org.eclipse.microprofile.openapi.annotations.media.Content
import org.eclipse.microprofile.openapi.annotations.media.Schema
import org.eclipse.microprofile.openapi.annotations.responses.APIResponse
import org.jboss.resteasy.reactive.ResponseStatus

/** REST boundary: speaks [AddressDto] only; the service and the entities stay behind it. */
@Path("/address-book")
@Authenticated
class AddressBookApi {
    @Inject
    lateinit var securityIdentity: SecurityIdentity

    @Inject
    @field:Default
    lateinit var addressService: AddressBookService

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    fun getAllAddresses(): Set<AddressDto> =
        addressService.getAllAddresses(getUserId()).map(Address::toDto).toSet()

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    @ResponseStatus(201)
    // SmallRye OpenAPI does not read @ResponseStatus: without this it documents 200 (AddressBookAPITest catches it)
    @APIResponse(
        responseCode = "201", description = "Created",
        content = [Content(mediaType = MediaType.APPLICATION_JSON, schema = Schema(implementation = AddressDto::class))],
    )
    fun newAddress(address: AddressDto): AddressDto =
        addressService.newAddress(getUserId(), address.toEntity()).toDto()

    @DELETE
    @Path("{id}")
    fun removeAddress(@PathParam("id") businessId: String) = addressService.removeAddress(getUserId(), businessId)

    private fun getUserId() = UserId(securityIdentity.principal.name)
}
