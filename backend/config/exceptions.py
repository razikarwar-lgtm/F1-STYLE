from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def customExceptionHandler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        message = "Please check the highlighted fields."
        errors = response.data

        if isinstance(errors, dict) and "detail" in errors:
            message = str(errors["detail"])
            errors = None
        elif isinstance(errors, dict) and "non_field_errors" in errors:
            nonField = errors["non_field_errors"]
            message = str(nonField[0]) if nonField else message
            errors = None
        elif isinstance(errors, list):
            message = str(errors[0]) if errors else "Request error."
            errors = None

        return Response(
            {
                "success": False,
                "message": message,
                "errors": errors,
            },
            status=response.status_code,
        )

    # Unexpected server error — never expose system/DB details
    return Response(
        {
            "success": False,
            "message": "Something went wrong on our server. Please try again later.",
            "errors": None,
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )