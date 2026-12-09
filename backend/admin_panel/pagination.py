from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class AdminUserPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "pageSize"
    max_page_size = 50

    def get_paginated_response(self, data):
        return Response(
            {
                "success": True,
                "message": "Users loaded successfully.",
                "pagination": {
                    "totalItems": self.page.paginator.count,
                    "totalPages": self.page.paginator.num_pages,
                    "currentPage": self.page.number,
                    "hasNext": self.page.has_next(),
                    "hasPrevious": self.page.has_previous(),
                },
                "data": data,
            }
        )